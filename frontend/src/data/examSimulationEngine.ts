import { Question } from "./questions";
import { getOverallMastery } from "./masteryEngine";
import { calculateReadiness } from "./readinessEngine";
import { getPassProbability, getPredictionConfidence } from "./passPredictionEngine";
import { addXP, checkAchievements } from "./gamificationEngine";

export interface ExamSimulation {
  id: string;
  startedAt: string;
  completedAt: string | null;
  score: number;
  percentage: number;
  durationMinutes: number;
  passed: boolean;
  subjectBreakdown: {
    math: number;
    reading: number;
    science: number;
    social: number;
  };
  difficulty: "easy" | "medium" | "hard";
  // Baseline metrics at start for predictor accuracy tracking
  readinessAtStart: number;
  masteryAtStart: number;
  passProbabilityAtStart: number;
  predictedScoreAtStart: number;
  // List of question IDs used in this simulation
  questionIds: string[];
  // User answers: questionId -> selectedAnswer
  answers: Record<string, string>;
  accuracyPercentage?: number; // Prediction accuracy tracked post-submission
}

export interface ExamForecast {
  predictedScore: number;
  confidence: number;
  passProbability: number;
}

export interface SimulationAnalytics {
  strengths: string[];
  weakestSubject: string;
  bestSubject: string;
  timeEfficiency: "Rushed" | "Optimal" | "Slow";
  passStatus: "PASS" | "FAIL";
  predictionAccuracy?: number;
}

const STORAGE_KEY = "aptivon_exam_simulations";

// ==========================================
// PROGRAMMATIC QUESTION BANK GENERATOR
// ==========================================

function generateMathQuestions(): Question[] {
  const list: Question[] = [];
  
  // Base 1: 3x - 7 = 14 template
  const vars1 = [
    { a: 3, b: 7, c: 14, ans: 7 },
    { a: 2, b: 5, c: 15, ans: 10 },
    { a: 4, b: 8, c: 24, ans: 8 },
    { a: 5, b: 10, c: 25, ans: 7 }
  ];
  vars1.forEach((v, idx) => {
    list.push({
      id: `math_gen_1_v${idx}`,
      topic: "Math Foundations",
      question: `Solve for x: ${v.a}x - ${v.b} = ${v.c - v.b}`, // Make sure answer is integer
      options: [`x = ${v.ans}`, `x = ${v.ans + 2}`, `x = ${v.ans - 3}`, `x = ${v.ans + 1}`],
      correctAnswer: `x = ${v.ans}`,
      explanation: `Add ${v.b} to both sides: ${v.a}x = ${v.c}. Divide by ${v.a}: x = ${v.ans}.`
    });
  });

  // Base 2: What is a + b?
  const vars2 = [
    { a: 23, b: 45, ans: 68 },
    { a: 112, b: 88, ans: 200 },
    { a: 57, b: 34, ans: 91 },
    { a: 79, b: 46, ans: 125 }
  ];
  vars2.forEach((v, idx) => {
    list.push({
      id: `math_gen_2_v${idx}`,
      topic: "Math Foundations",
      question: `What is ${v.a} + ${v.b}?`,
      options: [`${v.ans}`, `${v.ans - 10}`, `${v.ans + 5}`, `${v.ans - 2}`],
      correctAnswer: `${v.ans}`,
      explanation: `${v.a} plus ${v.b} equals ${v.ans}.`
    });
  });

  // Base 3: Absolute value
  const vars3 = [
    { a: -12, ans: 12 },
    { a: -98, ans: 98 },
    { a: -5.4, ans: 5.4 },
    { a: -345, ans: 345 }
  ];
  vars3.forEach((v, idx) => {
    list.push({
      id: `math_gen_3_v${idx}`,
      topic: "Math Foundations",
      question: `What is the absolute value of ${v.a}?`,
      options: [`${v.ans}`, `-${v.ans}`, `0`, `1`],
      correctAnswer: `${v.ans}`,
      explanation: `The absolute value represents a number's distance from zero, which is always positive.`
    });
  });

  // Base 4: Convert Fraction to Decimal
  const vars4 = [
    { num: 3, den: 4, ans: "0.75" },
    { num: 1, den: 5, ans: "0.2" },
    { num: 3, den: 8, ans: "0.375" },
    { num: 4, den: 5, ans: "0.8" }
  ];
  vars4.forEach((v, idx) => {
    list.push({
      id: `math_gen_4_v${idx}`,
      topic: "Fractions Basics",
      question: `Convert the fraction ${v.num}/${v.den} to a decimal.`,
      options: [`${v.ans}`, `0.50`, `0.25`, `0.60`],
      correctAnswer: v.ans,
      explanation: `Divide the numerator (${v.num}) by the denominator (${v.den}) to get ${v.ans}.`
    });
  });

  // Base 5: Adding Fractions
  const vars5 = [
    { n1: 1, d1: 2, n2: 1, d2: 4, ans: "3/4" },
    { n1: 2, d1: 3, n2: 1, d2: 6, ans: "5/6" },
    { n1: 1, d1: 5, n2: 2, d1_2: 5, ans: "3/5" }, // standard same den
    { n1: 1, d1: 3, n2: 1, d2: 2, ans: "5/6" }
  ];
  vars5.forEach((v, idx) => {
    list.push({
      id: `math_gen_5_v${idx}`,
      topic: "Fractions Basics",
      question: `What is ${v.n1}/${v.d1} + ${v.n2}/${v.d2 || 5}?`,
      options: [`${v.ans}`, `2/7`, `1/6`, `2/3`],
      correctAnswer: v.ans,
      explanation: `Find a common denominator, convert the fractions, and add the numerators to get ${v.ans}.`
    });
  });

  // Base 6: Area of Rectangle
  const vars6 = [
    { l: 8, w: 5, ans: 40 },
    { l: 12, w: 6, ans: 72 },
    { l: 15, w: 10, ans: 150 },
    { l: 9, w: 7, ans: 63 }
  ];
  vars6.forEach((v, idx) => {
    list.push({
      id: `math_gen_6_v${idx}`,
      topic: "Geometry Basics",
      question: `If a rectangle has a length of ${v.l} cm and a width of ${v.w} cm, what is its area?`,
      options: [`${v.ans} sq cm`, `${v.ans + 10} sq cm`, `${v.l + v.w} sq cm`, `${2 * (v.l + v.w)} sq cm`],
      correctAnswer: `${v.ans} sq cm`,
      explanation: `Area of a rectangle = length * width. For this rectangle, ${v.l} * ${v.w} = ${v.ans} square centimeters.`
    });
  });

  // Base 7: Mean average
  const vars7 = [
    { n1: 10, n2: 20, n3: 30, ans: 20 },
    { n1: 15, n2: 25, n3: 35, ans: 25 },
    { n1: 5, n2: 12, n3: 19, ans: 12 },
    { n1: 40, n2: 50, n3: 60, ans: 50 }
  ];
  vars7.forEach((v, idx) => {
    list.push({
      id: `math_gen_7_v${idx}`,
      topic: "Data Analysis",
      question: `What is the average (mean) of ${v.n1}, ${v.n2}, and ${v.n3}?`,
      options: [`${v.ans}`, `${v.ans - 5}`, `${v.ans + 5}`, `${v.ans * 3}`],
      correctAnswer: `${v.ans}`,
      explanation: `The mean is the sum of the numbers divided by the count. (${v.n1} + ${v.n2} + ${v.n3}) / 3 = ${v.ans}.`
    });
  });

  // Base 8: Discount
  const vars8 = [
    { price: 100, pct: 20, ans: 20 },
    { price: 80, pct: 10, ans: 8 },
    { price: 120, pct: 25, ans: 30 },
    { price: 200, pct: 15, ans: 30 }
  ];
  vars8.forEach((v, idx) => {
    list.push({
      id: `math_gen_8_v${idx}`,
      topic: "Fractions & Decimals",
      question: `A store offers a ${v.pct}% discount on a $${v.price} item. What is the discount amount?`,
      options: [`$${v.ans}`, `$${v.ans + 5}`, `$${v.price - v.ans}`, `$5`],
      correctAnswer: `$${v.ans}`,
      explanation: `Discount = price * percentage / 100. So, $${v.price} * ${v.pct}/100 = $${v.ans}.`
    });
  });

  // Base 9: Factor of a number
  const vars9 = [
    { num: 24, fact: 8, non: 9 },
    { num: 36, fact: 12, non: 7 },
    { num: 15, fact: 5, non: 6 },
    { num: 42, fact: 7, non: 8 }
  ];
  vars9.forEach((v, idx) => {
    list.push({
      id: `math_gen_9_v${idx}`,
      topic: "Math Foundations",
      question: `Which of the following is a factor of ${v.num}?`,
      options: [`${v.fact}`, `${v.non}`, `${v.num + 1}`, `${v.num - 2}`],
      correctAnswer: `${v.fact}`,
      explanation: `A factor divides a number evenly with no remainder. ${v.num} is divisible by ${v.fact}.`
    });
  });

  // Base 10: Solve simple algebraic multiplication
  const vars10 = [
    { a: 5, b: 35, ans: 7 },
    { a: 4, b: 32, ans: 8 },
    { a: 6, b: 42, ans: 7 },
    { a: 9, b: 81, ans: 9 }
  ];
  vars10.forEach((v, idx) => {
    list.push({
      id: `math_gen_10_v${idx}`,
      topic: "Math Intro",
      question: `Solve for y: ${v.a}y = ${v.b}`,
      options: [`y = ${v.ans}`, `y = ${v.ans + 2}`, `y = ${v.ans - 1}`, `y = ${v.b - v.a}`],
      correctAnswer: `y = ${v.ans}`,
      explanation: `Divide both sides by ${v.a} to isolate y. y = ${v.b} / ${v.a} = ${v.ans}.`
    });
  });

  // Base 11: Distance calculation
  const vars11 = [
    { speed: 60, hours: 3, ans: 180 },
    { speed: 50, hours: 4, ans: 200 },
    { speed: 70, hours: 2, ans: 140 },
    { speed: 55, hours: 2, ans: 110 }
  ];
  vars11.forEach((v, idx) => {
    list.push({
      id: `math_gen_11_v${idx}`,
      topic: "Math Foundations",
      question: `If a car travels at a constant speed of ${v.speed} mph for ${v.hours} hours, how far does it travel?`,
      options: [`${v.ans} miles`, `${v.speed + v.hours} miles`, `${v.ans - 20} miles`, `${v.speed / v.hours} miles`],
      correctAnswer: `${v.ans} miles`,
      explanation: `Distance = Speed * Time. Distance = ${v.speed} * ${v.hours} = ${v.ans} miles.`
    });
  });

  // Base 12: Percentage of a number
  const vars12 = [
    { pct: 20, of: 150, ans: 30 },
    { pct: 15, of: 200, ans: 30 },
    { pct: 40, of: 50, ans: 20 },
    { pct: 50, of: 90, ans: 45 }
  ];
  vars12.forEach((v, idx) => {
    list.push({
      id: `math_gen_12_v${idx}`,
      topic: "Fractions & Decimals",
      question: `What is ${v.pct}% of ${v.of}?`,
      options: [`${v.ans}`, `${v.ans + 10}`, `${v.pct + v.of}`, `${v.ans - 5}`],
      correctAnswer: `${v.ans}`,
      explanation: `${v.pct}% of ${v.of} = (${v.pct} / 100) * ${v.of} = ${v.ans}.`
    });
  });

  // Base 13: Perimeter of square
  const vars13 = [
    { s: 6, ans: 24 },
    { s: 10, ans: 40 },
    { s: 15, ans: 60 },
    { s: 8, ans: 32 }
  ];
  vars13.forEach((v, idx) => {
    list.push({
      id: `math_gen_13_v${idx}`,
      topic: "Geometry Basics",
      question: `What is the perimeter of a square with a side length of ${v.s} cm?`,
      options: [`${v.ans} cm`, `${v.s * v.s} cm`, `${2 * v.s} cm`, `${v.ans + 4} cm`],
      correctAnswer: `${v.ans} cm`,
      explanation: `The perimeter of a square = 4 * side length. Perimeter = 4 * ${v.s} = ${v.ans} cm.`
    });
  });

  // Base 14: Evaluate algebraic expression
  const vars14 = [
    { a: 3, b: 5, val: 4, ans: 17 },
    { a: 2, b: 10, val: 5, ans: 20 },
    { a: 4, b: 3, val: 6, ans: 27 },
    { a: 5, b: 1, val: 3, ans: 16 }
  ];
  vars14.forEach((v, idx) => {
    list.push({
      id: `math_gen_14_v${idx}`,
      topic: "Math Intro",
      question: `Evaluate the expression ${v.a}x + ${v.b} when x = ${v.val}.`,
      options: [`${v.ans}`, `${v.a * (v.val + v.b)}`, `${v.ans + 5}`, `${v.ans - 3}`],
      correctAnswer: `${v.ans}`,
      explanation: `Substitute x = ${v.val} into the expression: ${v.a}*(${v.val}) + ${v.b} = ${v.a * v.val} + ${v.b} = ${v.ans}.`
    });
  });

  // Base 15: Squared numbers addition
  const vars15 = [
    { a: 3, b: 4, ans: 25 },
    { a: 5, b: 12, ans: 169 },
    { a: 6, b: 8, ans: 100 },
    { a: 2, b: 3, ans: 13 }
  ];
  vars15.forEach((v, idx) => {
    list.push({
      id: `math_gen_15_v${idx}`,
      topic: "Math Foundations",
      question: `What is ${v.a} squared plus ${v.b} squared?`,
      options: [`${v.ans}`, `${v.a + v.b}`, `${(v.a + v.b) * (v.a + v.b)}`, `${v.ans + 10}`],
      correctAnswer: `${v.ans}`,
      explanation: `${v.a}^2 = ${v.a * v.a}, ${v.b}^2 = ${v.b * v.b}. Sum = ${v.a * v.a} + ${v.b * v.b} = ${v.ans}.`
    });
  });

  return list;
}

function generateReadingQuestions(): Question[] {
  const list: Question[] = [];

  // 1. Tone
  const vars1 = [
    { sent: "The dark clouds hung low, casting a gloomy shadow over the silent town.", ans: "Melancholic/Somber" },
    { sent: "Suddenly, a bright burst of laughter erupted from the children's room.", ans: "Joyful/Cheerful" },
    { sent: "The speaker stood rigid, speaking in a flat, monotone voice about the rules.", ans: "Indifferent/Neutral" },
    { sent: "His jaw tightened and his fists clenched as he glared at the door.", ans: "Angry/Hostile" }
  ];
  vars1.forEach((v, idx) => {
    list.push({
      id: `read_gen_1_v${idx}`,
      topic: "Reading Foundations",
      question: `Identify the tone of the sentence: '${v.sent}'`,
      options: [v.ans, "Energetic", "Objective", "Sarcastic"].filter((val, i, arr) => arr.indexOf(val) === i),
      correctAnswer: v.ans,
      explanation: `The word choices and imagery convey a distinct ${v.ans.toLowerCase()} tone.`
    });
  });

  // 2. Main purpose of text
  const vars2 = [
    { type: "an expository text", ans: "To explain or inform about a topic" },
    { type: "a persuasive essay", ans: "To persuade the reader to adopt a viewpoint" },
    { type: "a personal narrative", ans: "To share a personal story or experience" },
    { type: "a descriptive passage", ans: "To paint a sensory picture of a scene" }
  ];
  vars2.forEach((v, idx) => {
    list.push({
      id: `read_gen_2_v${idx}`,
      topic: "Reading Foundations",
      question: `What is the main purpose of ${v.type}?`,
      options: [v.ans, "To entertain with fiction", "To present random equations", "To outline rules of a game"],
      correctAnswer: v.ans,
      explanation: `The defining characteristic of ${v.type} is ${v.ans.toLowerCase()}.`
    });
  });

  // 3. Synonym
  const vars3 = [
    { word: "coherent", ans: "Logical and clear", options: ["Logical and clear", "Confusing", "Very brief", "Fragmented"] },
    { word: "elaborate", ans: "Detailed and complicated", options: ["Detailed and complicated", "Simple", "Old-fashioned", "Quiet"] },
    { word: "sparse", ans: "Thinly dispersed or scattered", options: ["Thinly dispersed or scattered", "Abundant", "Heavy", "Colorless"] },
    { word: "gullible", ans: "Easily deceived", options: ["Easily deceived", "Highly intelligent", "Stubborn", "Careful"] }
  ];
  vars3.forEach((v, idx) => {
    list.push({
      id: `read_gen_3_v${idx}`,
      topic: "Reading Intro",
      question: `A synonym for the word '${v.word}' is:`,
      options: v.options,
      correctAnswer: v.ans,
      explanation: `'${v.word}' is best defined as being ${v.ans.toLowerCase()}.`
    });
  });

  // 4. Inference
  const vars4 = [
    { scenario: "Someone grabs an umbrella and a raincoat before going outside.", inference: "It is raining or about to rain outside." },
    { scenario: "The alarm rings and the sun starts shining through the window blinds.", inference: "It is morning." },
    { scenario: "The dog hides under the bed during a loud thunderstorm.", inference: "The dog is scared of the thunder." },
    { scenario: "A student receives a report card and smiles proudly.", inference: "The student got good grades." }
  ];
  vars4.forEach((v, idx) => {
    list.push({
      id: `read_gen_4_v${idx}`,
      topic: "Reading Foundations",
      question: `Read the scenario: '${v.scenario}' What can you infer from this?`,
      options: [v.inference, "It is night time.", "Someone is angry.", "Nothing can be inferred."],
      correctAnswer: v.inference,
      explanation: `An inference is a logical conclusion drawn from statements or actions in the text.`
    });
  });

  // 5. Author bias
  const vars5 = [
    { sent: "This terrible policy will destroy our town's history.", ans: "Emotional language like 'terrible' and 'destroy'" },
    { sent: "Only a fool would support this ridiculous proposal.", ans: "Insulting terms like 'fool' and 'ridiculous'" },
    { sent: "The beautiful initiative will bring wonderful change.", ans: "Positive loaded words like 'beautiful' and 'wonderful'" },
    { sent: "While the program has costs, its benefits outweigh them.", ans: "A slightly unbalanced claim of benefits" }
  ];
  vars5.forEach((v, idx) => {
    list.push({
      id: `read_gen_5_v${idx}`,
      topic: "Reading Foundations",
      question: `What reveals author bias in the sentence: '${v.sent}'`,
      options: [v.ans, "The length of the sentence", "Use of punctuation", "No bias is present"],
      correctAnswer: v.ans,
      explanation: `Loaded words and emotional language are clear indicators of author bias.`
    });
  });

  // 6. Metaphor
  const vars6 = [
    { phrase: "Time is a thief.", meaning: "Time slips away quietly without us noticing." },
    { phrase: "He has a heart of stone.", meaning: "He is cold, unfeeling, and unforgiving." },
    { phrase: "The classroom was a zoo.", meaning: "The classroom was loud, chaotic, and disorganized." },
    { phrase: "America is a melting pot.", meaning: "America is a place where diverse cultures blend together." }
  ];
  vars6.forEach((v, idx) => {
    list.push({
      id: `read_gen_6_v${idx}`,
      topic: "Reading Intro",
      question: `What does the metaphor '${v.phrase}' mean?`,
      options: [v.meaning, "It should be taken literally.", "It is a scientific fact.", "It has no meaning."],
      correctAnswer: v.meaning,
      explanation: `A metaphor compares two unrelated things directly to highlight a shared characteristic.`
    });
  });

  // 7. Fact vs Opinion
  const vars7 = [
    { statement: "The Earth revolves around the Sun.", ans: "Fact", explanation: "This is a scientifically proven truth that can be verified." },
    { statement: "Chocolate is the best ice cream flavor.", ans: "Opinion", explanation: "This is a personal preference and cannot be proven true for everyone." },
    { statement: "Water boils at 100 degrees Celsius at sea level.", ans: "Fact", explanation: "This is a verifiable physical measurement." },
    { statement: "Winter is the most beautiful season.", ans: "Opinion", explanation: "This is a subjective aesthetic judgement." }
  ];
  vars7.forEach((v, idx) => {
    list.push({
      id: `read_gen_7_v${idx}`,
      topic: "Reading Foundations",
      question: `Classify the statement: '${v.statement}'`,
      options: ["Fact", "Opinion", "Both", "Neither"],
      correctAnswer: v.ans,
      explanation: v.explanation
    });
  });

  // 8. Sources
  const vars8 = [
    { source: "A diary entry written by a soldier during the Civil War", ans: "Primary source" },
    { source: "A history textbook chapter about the Civil War", ans: "Secondary source" },
    { source: "An original photograph of Abraham Lincoln", ans: "Primary source" },
    { source: "A modern biography of Abraham Lincoln", ans: "Secondary source" }
  ];
  vars8.forEach((v, idx) => {
    list.push({
      id: `read_gen_8_v${idx}`,
      topic: "Reading Intro",
      question: `Classify the source: '${v.source}'`,
      options: ["Primary source", "Secondary source", "Tertiary source", "None of the above"],
      correctAnswer: v.ans,
      explanation: `Primary sources are direct, first-hand accounts. Secondary sources interpret or analyze primary sources.`
    });
  });

  // 9. Context Clues
  const vars9 = [
    { sentence: "The climate was so arid that plants could barely survive in the dry soil.", word: "arid", ans: "Dry/Desert-like" },
    { sentence: "She was so meticulous that she checked her essay three times for spelling errors.", word: "meticulous", ans: "Extremely careful and precise" },
    { sentence: "The loud noise was ephemeral, lasting only for a second before silence returned.", word: "ephemeral", ans: "Short-lived / Temporary" },
    { sentence: "The child was gregarious, making friends with everyone at the park.", word: "gregarious", ans: "Sociable and outgoing" }
  ];
  vars9.forEach((v, idx) => {
    list.push({
      id: `read_gen_9_v${idx}`,
      topic: "Reading Foundations",
      question: `Using context clues from the sentence: '${v.sentence}', what is the meaning of '${v.word}'?`,
      options: [v.ans, "Wet/Rainy", "Careless", "Loud and noisy", "Shy and quiet"],
      correctAnswer: v.ans,
      explanation: `Context clues within the sentence point directly to the correct definition.`
    });
  });

  // 10. Thesis statement location
  const vars10 = [
    { structure: "a standard 5-paragraph introductory essay", ans: "At the end of the introductory paragraph" },
    { structure: "a persuasive speech conclusion", ans: "Restated at the beginning of the conclusion" },
    { structure: "a descriptive article", ans: "Introduced early to set the central theme" },
    { structure: "an academic paper abstract", ans: "In the summary of the paper's main argument" }
  ];
  vars10.forEach((v, idx) => {
    list.push({
      id: `read_gen_10_v${idx}`,
      topic: "Reading Intro",
      question: `Where is the thesis statement typically located in ${v.structure}?`,
      options: [v.ans, "In the middle of the body paragraphs", "Nowhere, it is implied", "Only in the title"],
      correctAnswer: v.ans,
      explanation: `The thesis statement outlines the core argument and is placed strategically to guide the reader.`
    });
  });

  return list;
}

function generateScienceQuestions(): Question[] {
  const list: Question[] = [];

  // 1. Independent variable
  const vars1 = [
    { test: "how sunlight affects plant height", iv: "The amount of sunlight" },
    { test: "how fertilizer affects crop yield", iv: "The type/amount of fertilizer" },
    { test: "how study time affects test scores", iv: "The time spent studying" },
    { test: "how temperature affects ice melt speed", iv: "The ambient temperature" }
  ];
  vars1.forEach((v, idx) => {
    list.push({
      id: `sci_gen_1_v${idx}`,
      topic: "Scientific Method",
      question: `In an experiment testing ${v.test}, what is the independent variable?`,
      options: [v.iv, "The final result", "The control group", "The duration of the experiment"],
      correctAnswer: v.iv,
      explanation: `The independent variable is the factor that is directly manipulated or changed by the scientist.`
    });
  });

  // 2. Dependent variable
  const vars2 = [
    { test: "how sunlight affects plant height", dv: "The plant height" },
    { test: "how fertilizer affects crop yield", dv: "The crop yield" },
    { test: "how study time affects test scores", dv: "The test scores" },
    { test: "how temperature affects ice melt speed", dv: "The speed of ice melting" }
  ];
  vars2.forEach((v, idx) => {
    list.push({
      id: `sci_gen_2_v${idx}`,
      topic: "Scientific Method",
      question: `In an experiment testing ${v.test}, what is the dependent variable?`,
      options: [v.dv, "The independent variable", "The laboratory location", "The tool used for measurement"],
      correctAnswer: v.dv,
      explanation: `The dependent variable is what is measured or observed as a response to changes in the independent variable.`
    });
  });

  // 3. Control group
  const vars3 = [
    { exp: "testing a new pill", control: "A group taking a placebo (inactive pill)" },
    { exp: "testing fertilizer on grass growth", control: "A patch of grass with no fertilizer applied" },
    { exp: "testing sound effects on sleep quality", control: "A sleeping environment with complete silence" },
    { exp: "testing heat on chemical reaction speed", control: "A reaction conducted at standard room temperature" }
  ];
  vars3.forEach((v, idx) => {
    list.push({
      id: `sci_gen_3_v${idx}`,
      topic: "Scientific Method",
      question: `When ${v.exp}, which of the following represents the control group?`,
      options: [v.control, "A group tested under extreme conditions", "The scientists running the test", "A random selection of data points"],
      correctAnswer: v.control,
      explanation: `The control group serves as a baseline comparison, kept in a standard state without the experimental treatment.`
    });
  });

  // 4. Hypothesis
  const vars4 = [
    { term: "hypothesis", ans: "An educated, testable prediction" },
    { term: "scientific theory", ans: "A well-substantiated explanation of natural phenomena" },
    { term: "scientific law", ans: "A statement summarizing observed relationships in nature" },
    { term: "conclusion", ans: "A summary of results relative to the hypothesis" }
  ];
  vars4.forEach((v, idx) => {
    list.push({
      id: `sci_gen_4_v${idx}`,
      topic: "Scientific Method",
      question: `Which of the following best defines a ${v.term}?`,
      options: [v.ans, "A guess with no evidence", "An absolute unchangeable truth", "A mathematical equation"],
      correctAnswer: v.ans,
      explanation: `A ${v.term} is defined as ${v.ans.toLowerCase()}.`
    });
  });

  // 5. Steps order
  const vars5 = [
    { first: "Making an observation", ans: "Observation" },
    { first: "Formulating a testable prediction", ans: "Hypothesis" },
    { first: "Conducting the experiment", ans: "Experiment" },
    { first: "Analyzing the gathered data", ans: "Analysis" }
  ];
  vars5.forEach((v, idx) => {
    list.push({
      id: `sci_gen_5_v${idx}`,
      topic: "Science Method Intro",
      question: `When a scientist is '${v.first}', which phase of the scientific method is this?`,
      options: [v.ans, "Conclusion", "Peer review", "Publishing"],
      correctAnswer: v.ans,
      explanation: `This action aligns directly with the '${v.ans}' phase of the scientific method.`
    });
  });

  // 6. Photosynthesis
  const vars6 = [
    { req: "reactants", ans: "Carbon dioxide, water, and sunlight" },
    { req: "products", ans: "Glucose and oxygen" },
    { req: "catalysts", ans: "Chlorophyll in chloroplasts" },
    { req: "main energy output", ans: "Chemical energy stored in sugar bonds" }
  ];
  vars6.forEach((v, idx) => {
    list.push({
      id: `sci_gen_6_v${idx}`,
      topic: "Life Science Foundations",
      question: `What are the primary ${v.req} of photosynthesis?`,
      options: [v.ans, "Nitrogen and oxygen", "Carbon monoxide and heat", "Helium and soil minerals"],
      correctAnswer: v.ans,
      explanation: `Photosynthesis converts carbon dioxide and water using light energy into glucose and oxygen.`
    });
  });

  // 7. Matter characteristics
  const vars7 = [
    { state: "Gas", ans: "Takes the volume and shape of its container" },
    { state: "Liquid", ans: "Has a definite volume but takes the shape of its container" },
    { state: "Solid", ans: "Has a definite volume and a definite shape" },
    { state: "Plasma", ans: "Highly ionized gas at extremely high temperatures" }
  ];
  vars7.forEach((v, idx) => {
    list.push({
      id: `sci_gen_7_v${idx}`,
      topic: "Physical Science",
      question: `Which statement best describes the characteristics of a ${v.state}?`,
      options: [v.ans, "It has no physical weight.", "It exists only in space vacuum.", "It cannot change its state."],
      correctAnswer: v.ans,
      explanation: `This aligns with the molecular packing and properties of a ${v.state.toLowerCase()}.`
    });
  });

  // 8. Graph trends
  const vars8 = [
    { relation: "As temperature increases, pressure increases.", ans: "Direct relationship" },
    { relation: "As temperature increases, volume decreases.", ans: "Inverse relationship" },
    { relation: "As time goes on, the test score remains unchanged.", ans: "No relationship" },
    { relation: "Pressure rises rapidly then stabilizes at a peak.", ans: "Non-linear plateau trend" }
  ];
  vars8.forEach((v, idx) => {
    list.push({
      id: `sci_gen_8_v${idx}`,
      topic: "Science Method Intro",
      question: `An analysis of a data chart shows: '${v.relation}' What type of trend is this?`,
      options: [v.ans, "Hypothetical error", "Control constant", "Random error pattern"],
      correctAnswer: v.ans,
      explanation: `This relationship trend indicates a clear ${v.ans.toLowerCase()}.`
    });
  });

  return list;
}

function generateSocialQuestions(): Question[] {
  const list: Question[] = [];

  // 1. Branches
  const vars1 = [
    { count: "Three", ans: "Legislative, Executive, and Judicial" },
    { count: "US Federal Government", ans: "Three branches" },
    { count: "checks and balances", ans: "Preventing any single branch from dominating" },
    { count: "separation of powers", ans: "Dividing duties among distinct branches" }
  ];
  vars1.forEach((v, idx) => {
    list.push({
      id: `soc_gen_1_v${idx}`,
      topic: "Civics Foundations",
      question: `What is the primary function or structure associated with '${v.count}' in the United States government?`,
      options: [v.ans, "State level governors dictating laws", "The military command structure", "A monarchal ruling body"],
      correctAnswer: v.ans,
      explanation: `The U.S. Constitution outlines three distinct branches of federal government to enforce separation of powers.`
    });
  });

  // 2. Legislative
  const vars2 = [
    { term: "Congress", ans: "Writing and passing federal laws" },
    { term: "Senate", ans: "Approving treaties and presidential appointments" },
    { term: "House of Representatives", ans: "Initiating tax bills and impeachment charges" },
    { term: "Legislative branch", ans: "Making laws" }
  ];
  vars2.forEach((v, idx) => {
    list.push({
      id: `soc_gen_2_v${idx}`,
      topic: "Civics Foundations",
      question: `What is the primary responsibility of the ${v.term}?`,
      options: [v.ans, "Interpreting constitutionality", "Commanding the armed forces", "Managing state highways"],
      correctAnswer: v.ans,
      explanation: `The legislative branch (Senate & House of Representatives) is tasked with making and debating laws.`
    });
  });

  // 3. Executive
  const vars3 = [
    { role: "President", ans: "Enforcing laws and commanding the military" },
    { role: "Cabinet", ans: "Advising the President on policy areas" },
    { role: "Veto", ans: "The Presidential power to reject a bill passed by Congress" },
    { role: "Executive branch", ans: "Enforcing laws" }
  ];
  vars3.forEach((v, idx) => {
    list.push({
      id: `soc_gen_3_v${idx}`,
      topic: "Civics Foundations",
      question: `In U.S. government, what is the primary role or definition of the ${v.role}?`,
      options: [v.ans, "Drafting tax legislations", "Ruling on court appeals", "Deciding city zoning laws"],
      correctAnswer: v.ans,
      explanation: `The executive branch, led by the President, enforces federal laws and directs foreign policy.`
    });
  });

  // 4. Judicial
  const vars4 = [
    { body: "Supreme Court", ans: "Interpreting laws and the Constitution" },
    { body: "Judicial Review", ans: "Evaluating the constitutionality of legislative acts" },
    { body: "Federal Judges", ans: "Appointed for life to maintain independence" },
    { body: "Judicial Branch", ans: "Interpreting laws" }
  ];
  vars4.forEach((v, idx) => {
    list.push({
      id: `soc_gen_4_v${idx}`,
      topic: "Civics Foundations",
      question: `What is the key role or aspect of the ${v.body}?`,
      options: [v.ans, "Declaring war on other nations", "Collecting national income taxes", "Appointing members of Congress"],
      correctAnswer: v.ans,
      explanation: `The judiciary interprets laws to ensure they align with the U.S. Constitution.`
    });
  });

  // 5. Constitution
  const vars5 = [
    { desc: "supreme law of the United States", ans: "The Constitution" },
    { desc: "formal document declaring independence from Britain", ans: "The Declaration of Independence" },
    { desc: "first government charter replaced due to weakness", ans: "The Articles of Confederation" },
    { desc: "amendments outline", ans: "Enabling the Constitution to adapt to changing times" }
  ];
  vars5.forEach((v, idx) => {
    list.push({
      id: `soc_gen_5_v${idx}`,
      topic: "Social Studies Intro",
      question: `Which document matches the description: '${v.desc}'?`,
      options: [v.ans, "The Bill of Rights", "The Federalist Papers", "The Magna Carta"],
      correctAnswer: v.ans,
      explanation: `This document holds a central historical place as the ${v.desc}.`
    });
  });

  // 6. Bill of Rights
  const vars6 = [
    { num: "First Amendment", ans: "Freedom of speech, religion, press, and assembly" },
    { num: "Second Amendment", ans: "The right of the people to keep and bear arms" },
    { num: "Fourth Amendment", ans: "Protection against unreasonable searches and seizures" },
    { num: "Bill of Rights", ans: "The first ten amendments protecting individual liberties" }
  ];
  vars6.forEach((v, idx) => {
    list.push({
      id: `soc_gen_6_v${idx}`,
      topic: "Civics Foundations",
      question: `What rights or protections are defined by the ${v.num}?`,
      options: [v.ans, "The power to elect a king", "Guaranteed employment in government", "Tax-free living"],
      correctAnswer: v.ans,
      explanation: `The ${v.num} is a fundamental pillar protecting individual liberties.`
    });
  });

  // 7. Democracy type
  const vars7 = [
    { country: "United States", ans: "Representative republic" },
    { country: "direct democracy", ans: "Citizens voting directly on all laws" },
    { country: "constitutional monarchy", ans: "A king or queen acts as head of state within constitutional limits" },
    { country: "oligarchy", ans: "Rule by a small group of wealthy individuals" },
    { country: "autocracy", ans: "Rule by one person with absolute power" }
  ];
  vars7.forEach((v, idx) => {
    list.push({
      id: `soc_gen_7_v${idx}`,
      topic: "Social Studies Intro",
      question: `What form of government describes the ${v.country}?`,
      options: [v.ans, "Absolute dictatorship", "Military junta", "Anarchy"],
      correctAnswer: v.ans,
      explanation: `This describes the constitutional structure of the ${v.country}'s government.`
    });
  });

  // 8. Checks and balances
  const vars8 = [
    { power: "Congress overriding a presidential veto", ans: "Legislative check on the Executive branch" },
    { power: "The President vetoing a bill passed by Congress", ans: "Executive check on the Legislative branch" },
    { power: "The Supreme Court declaring a law unconstitutional", ans: "Judicial check on the Legislative branch" },
    { power: "The Senate rejecting a Supreme Court nominee", ans: "Legislative check on the Judicial/Executive branches" }
  ];
  vars8.forEach((v, idx) => {
    list.push({
      id: `soc_gen_8_v${idx}`,
      topic: "Civics Foundations",
      question: `In the system of checks and balances, what is represented by '${v.power}'?`,
      options: [v.ans, "A direct democracy vote", "An executive order override", "A state government veto"],
      correctAnswer: v.ans,
      explanation: `This is a classic example of checks and balances where one branch limits the power of another.`
    });
  });

  return list;
}

export const GED_QUESTION_BANK = {
  math: generateMathQuestions(),
  reading: generateReadingQuestions(),
  science: generateScienceQuestions(),
  social: generateSocialQuestions()
};

// Verify sizes are sufficient
// math: 15 base * 4 = 60
// reading: 10 base * 4 = 40
// science: 8 base * 4 = 32
// social: 7 base * 5 (added autocracy to make 5 vars) -> 7 * 5 = 35

// Helper to shuffle a list and pick N elements
function getSample<T>(arr: T[], n: number): T[] {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, n);
}

// ==========================================
// CORE ENGINE FUNCTIONS
// ==========================================

/**
 * Loads exam simulations history list from localStorage.
 */
export function getSimulationHistory(): ExamSimulation[] {
  if (typeof window === "undefined" || !window.localStorage) {
    return [];
  }
  try {
    const data = window.localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Failed to parse simulations history from localStorage:", e);
    return [];
  }
}

/**
 * Saves exam simulations history list to localStorage.
 */
export function saveSimulationHistory(history: ExamSimulation[]): void {
  if (typeof window === "undefined" || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch (e) {
    console.error("Failed to save simulations history to localStorage:", e);
  }
}

/**
 * Starts a new timed mock exam simulation, logging baseline forecasts.
 */
export function startSimulation(difficulty: "easy" | "medium" | "hard" = "medium"): {
  simulation: ExamSimulation;
  questions: Question[];
} {
  const overallMastery = getOverallMastery() ?? 50;
  const readiness = calculateReadiness(0, 0); // fallback or defaults
  const readinessScore = readiness?.readinessScore ?? 50;
  const passProbability = getPassProbability(0, 0);
  const confidence = getPredictionConfidence();

  // Generate baseline predicted score based on forecast formula
  const recentRecords = getOverallMastery();
  const records = typeof window !== "undefined" ? window.localStorage.getItem("aptivon_mastery_records") : null;
  let avgAccuracy = 60;
  if (records) {
    try {
      const parsed = JSON.parse(records);
      const vals = Object.values(parsed) as any[];
      if (vals.length > 0) {
        avgAccuracy = Math.round(vals.reduce((sum, v) => sum + (v.accuracy || 0), 0) / vals.length);
      }
    } catch(e) {}
  }
  const predictedPct = Math.max(0, Math.min(100, Math.round(overallMastery * 0.4 + readinessScore * 0.4 + avgAccuracy * 0.2)));
  const predictedScoreAtStart = 100 + predictedPct;

  // Sample questions based on GED distribution: 15 math, 10 reading, 8 science, 7 social
  const sampledMath = getSample(GED_QUESTION_BANK.math, 15);
  const sampledReading = getSample(GED_QUESTION_BANK.reading, 10);
  const sampledScience = getSample(GED_QUESTION_BANK.science, 8);
  const sampledSocial = getSample(GED_QUESTION_BANK.social, 7);

  const questions = [
    ...sampledMath,
    ...sampledReading,
    ...sampledScience,
    ...sampledSocial
  ];

  const simulation: ExamSimulation = {
    id: "sim_" + Date.now(),
    startedAt: new Date().toISOString(),
    completedAt: null,
    score: 0,
    percentage: 0,
    durationMinutes: 0,
    passed: false,
    subjectBreakdown: {
      math: 0,
      reading: 0,
      science: 0,
      social: 0
    },
    difficulty,
    readinessAtStart: readinessScore,
    masteryAtStart: overallMastery,
    passProbabilityAtStart: passProbability,
    predictedScoreAtStart,
    questionIds: questions.map(q => q.id),
    answers: {}
  };

  const history = getSimulationHistory();
  history.push(simulation);
  saveSimulationHistory(history);

  return {
    simulation,
    questions
  };
}

/**
 * Calculates score representation using the 100 + percentage formula.
 */
export function calculateSimulationScore(correctCount: number, totalCount: number): number {
  if (totalCount <= 0) return 100;
  const percentage = Math.round((correctCount / totalCount) * 100);
  return 100 + percentage;
}

/**
 * Submits simulation answers, grades the exam, triggers XP bonuses and achievement unlocks.
 */
export function submitSimulation(
  id: string,
  answers: Record<string, string>,
  questions: Question[],
  elapsedSeconds: number
): {
  simulation: ExamSimulation;
  xpEarned: number;
  unlockedAchievements: string[];
} {
  const history = getSimulationHistory();
  const simIndex = history.findIndex(s => s.id === id);
  if (simIndex === -1) {
    throw new Error(`Simulation session with ID ${id} not found.`);
  }

  const sim = history[simIndex];
  sim.answers = answers;
  sim.completedAt = new Date().toISOString();
  sim.durationMinutes = Math.max(1, Math.round(elapsedSeconds / 60));

  // Grade the simulation questions
  let correctTotal = 0;
  const subjectCorrect = { math: 0, reading: 0, science: 0, social: 0 };
  const subjectTotal = { math: 0, reading: 0, science: 0, social: 0 };

  questions.forEach(q => {
    // Detect subject type from ID prefix
    let subject: "math" | "reading" | "science" | "social" = "math";
    if (q.id.startsWith("read_")) subject = "reading";
    else if (q.id.startsWith("sci_")) subject = "science";
    else if (q.id.startsWith("soc_")) subject = "social";

    subjectTotal[subject]++;
    const userAns = answers[q.id];
    if (userAns && userAns.trim() === q.correctAnswer.trim()) {
      correctTotal++;
      subjectCorrect[subject]++;
    }
  });

  const percentage = Math.round((correctTotal / questions.length) * 100);
  const score = 100 + percentage;
  const passed = score >= 145;

  sim.percentage = percentage;
  sim.score = score;
  sim.passed = passed;

  sim.subjectBreakdown = {
    math: subjectTotal.math > 0 ? Math.round((subjectCorrect.math / subjectTotal.math) * 100) : 0,
    reading: subjectTotal.reading > 0 ? Math.round((subjectCorrect.reading / subjectTotal.reading) * 100) : 0,
    science: subjectTotal.science > 0 ? Math.round((subjectCorrect.science / subjectTotal.science) * 100) : 0,
    social: subjectTotal.social > 0 ? Math.round((subjectCorrect.social / subjectTotal.social) * 100) : 0
  };

  // Prediction accuracy tracking: 100 - abs(predicted - actual)
  sim.accuracyPercentage = Math.max(0, 100 - Math.abs(sim.predictedScoreAtStart - score));

  // Update history record
  history[simIndex] = sim;
  saveSimulationHistory(history);

  // Trigger gamification rewards
  let xpEarned = 0;
  if (passed) xpEarned += 50;
  if (score > 170) xpEarned += 75;
  if (score === 200) xpEarned += 150; // Perfect score

  if (xpEarned > 0) {
    addXP(xpEarned);
  }

  // Check achievements scan
  const unlockedAchievements = checkAchievements();

  return {
    simulation: sim,
    xpEarned,
    unlockedAchievements
  };
}

/**
 * Generates the live forecast details combining pass prediction metrics.
 */
export function generateExamForecast(): ExamForecast {
  const overallMastery = getOverallMastery() ?? 50;
  const readiness = calculateReadiness(0, 0); // fallback default
  const readinessScore = readiness?.readinessScore ?? 50;
  const passProbability = getPassProbability(0, 0);
  const confidence = getPredictionConfidence();

  // Load mastery records to get average topic accuracy
  const records = getSimulationHistory(); // or loadMasteryRecords from mastery engine
  let avgAccuracy = 60;
  if (typeof window !== "undefined") {
    const rawMastery = window.localStorage.getItem("aptivon_mastery_records");
    if (rawMastery) {
      try {
        const parsed = JSON.parse(rawMastery);
        const vals = Object.values(parsed) as any[];
        if (vals.length > 0) {
          avgAccuracy = Math.round(vals.reduce((sum, v) => sum + (v.accuracy || 0), 0) / vals.length);
        }
      } catch (e) {}
    }
  }

  // Forecast score: 100 + (Mastery*0.4 + Readiness*0.4 + Accuracy*0.2)
  const predictedPct = Math.max(0, Math.min(100, Math.round(overallMastery * 0.4 + readinessScore * 0.4 + avgAccuracy * 0.2)));
  const predictedScore = 100 + predictedPct;

  return {
    predictedScore,
    confidence,
    passProbability
  };
}

/**
 * Retrieves the best simulation score record.
 */
export function getBestSimulation(): ExamSimulation | null {
  const history = getSimulationHistory().filter(s => s.completedAt !== null);
  if (history.length === 0) return null;
  return history.reduce((best, curr) => (curr.score > best.score ? curr : best), history[0]);
}

/**
 * Retrieves the average score of all completed simulations.
 */
export function getAverageSimulation(): number | null {
  const history = getSimulationHistory().filter(s => s.completedAt !== null);
  if (history.length === 0) return null;
  const sum = history.reduce((acc, curr) => acc + curr.score, 0);
  return Math.round(sum / history.length);
}

/**
 * Compiles advanced performance analytics post-simulation.
 */
export function generateSimulationAnalytics(sim: ExamSimulation): SimulationAnalytics {
  const breakdowns = sim.subjectBreakdown;
  
  // Best and worst subjects
  const subjects = [
    { name: "Math", score: breakdowns.math },
    { name: "Reading", score: breakdowns.reading },
    { name: "Science", score: breakdowns.science },
    { name: "Social Studies", score: breakdowns.social }
  ];

  subjects.sort((a, b) => b.score - a.score);
  const bestSubject = subjects[0].name;
  const weakestSubject = subjects[subjects.length - 1].name;

  // Strengths list (scores >= 75)
  const strengths = subjects
    .filter(s => s.score >= 75)
    .map(s => s.name);

  // Time efficiency assessment
  // Max 90 minutes. If they finished with < 5 mins left -> Rushed
  // If finished with > 45 mins left but score < 145 -> Slow / careless? Let's label:
  // If durationMinutes <= 45 -> Optimal/Fast. If > 85 -> Rushed. Else Optimal.
  let timeEfficiency: "Rushed" | "Optimal" | "Slow" = "Optimal";
  if (sim.durationMinutes >= 85) {
    timeEfficiency = "Rushed";
  } else if (sim.durationMinutes < 30 && sim.score < 145) {
    timeEfficiency = "Slow"; // Completed too fast but low accuracy
  } else {
    timeEfficiency = "Optimal";
  }

  return {
    strengths: strengths.length > 0 ? strengths : [bestSubject],
    weakestSubject,
    bestSubject,
    timeEfficiency,
    passStatus: sim.passed ? "PASS" : "FAIL",
    predictionAccuracy: sim.accuracyPercentage
  };
}
