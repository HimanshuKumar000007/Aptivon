export interface Question {
  id: string;
  topic: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

const MATH_QUESTIONS: Question[] = [
  {
    id: "math_001",
    topic: "Math Foundations",
    question: "What is 5 + 7?",
    options: ["10", "12", "15", "18"],
    correctAnswer: "12",
    explanation: "5 + 7 equals 12."
  },
  {
    id: "math_002",
    topic: "Math Foundations",
    question: "Solve for x: 3x - 7 = 14",
    options: ["x = 5", "x = 7", "x = 9", "x = 3"],
    correctAnswer: "x = 7",
    explanation: "First, add 7 to both sides: 3x = 21. Then, divide both sides by 3 to isolate x: x = 7."
  },
  {
    id: "math_003",
    topic: "Math Foundations",
    question: "Which of the following is a prime number?",
    options: ["9", "15", "17", "21"],
    correctAnswer: "17",
    explanation: "A prime number is only divisible by 1 and itself. 17 has no other divisors."
  },
  {
    id: "math_004",
    topic: "Math Foundations",
    question: "What is the absolute value of -15?",
    options: ["-15", "15", "0", "1.5"],
    correctAnswer: "15",
    explanation: "The absolute value of a number represents its distance from zero, which is always non-negative. Therefore, |-15| = 15."
  }
];

const FRACTIONS_QUESTIONS: Question[] = [
  {
    id: "frac_001",
    topic: "Fractions Basics",
    question: "Convert 3/4 to a decimal.",
    options: ["0.50", "0.75", "0.25", "0.80"],
    correctAnswer: "0.75",
    explanation: "3 divided by 4 equals 0.75."
  },
  {
    id: "frac_002",
    topic: "Fractions Basics",
    question: "What is 1/2 + 1/4?",
    options: ["2/6", "3/4", "1/8", "2/4"],
    correctAnswer: "3/4",
    explanation: "Find a common denominator: 1/2 is equivalent to 2/4. Then, 2/4 + 1/4 = 3/4."
  },
  {
    id: "frac_003",
    topic: "Fractions Basics",
    question: "What is the reciprocal of 5?",
    options: ["-5", "1/5", "5/1", "0.5"],
    correctAnswer: "1/5",
    explanation: "The reciprocal of a number is 1 divided by that number. For 5, it is 1/5."
  },
  {
    id: "frac_004",
    topic: "Fractions Basics",
    question: "Which fraction is equivalent to 2/3?",
    options: ["4/9", "6/9", "5/6", "3/2"],
    correctAnswer: "6/9",
    explanation: "Multiply the numerator and denominator of 2/3 by 3: (2*3)/(3*3) = 6/9."
  }
];

const READING_QUESTIONS: Question[] = [
  {
    id: "read_001",
    topic: "Reading Foundations",
    question: "Identify the tone of the sentence: 'The dark clouds hung low, casting a gloomy shadow over the silent town.'",
    options: ["Joyful", "Melancholic/Somber", "Energetic", "Indifferent"],
    correctAnswer: "Melancholic/Somber",
    explanation: "Words like 'dark', 'gloomy', and 'silent' create a somber, melancholic tone."
  },
  {
    id: "read_002",
    topic: "Reading Foundations",
    question: "What is the main purpose of an expository text?",
    options: ["To entertain the reader", "To explain or inform about a topic", "To persuade the reader to take action", "To tell a fictional story"],
    correctAnswer: "To explain or inform about a topic",
    explanation: "Expository writing is informational and explains a specific topic with facts and details."
  },
  {
    id: "read_003",
    topic: "Reading Foundations",
    question: "A synonym for 'coherent' is:",
    options: ["Confusing", "Logical and clear", "Fragmented", "Brief"],
    correctAnswer: "Logical and clear",
    explanation: "Coherent means logical, consistent, and easy to understand."
  },
  {
    id: "read_004",
    topic: "Reading Foundations",
    question: "What is an inference in reading comprehension?",
    options: ["A direct quote from the text", "An educated guess based on evidence in the text", "A summary of the entire passage", "The dictionary definition of a word"],
    correctAnswer: "An educated guess based on evidence in the text",
    explanation: "An inference is a logical conclusion drawn from statements in the text, rather than information directly stated."
  }
];

const SCIENCE_QUESTIONS: Question[] = [
  {
    id: "sci_001",
    topic: "Scientific Method",
    question: "What is a hypothesis?",
    options: ["A proven fact", "An educated, testable prediction", "A final conclusion", "A data table"],
    correctAnswer: "An educated, testable prediction",
    explanation: "A hypothesis is a proposed explanation or prediction that can be tested through experimentation."
  },
  {
    id: "sci_002",
    topic: "Scientific Method",
    question: "In an experiment testing how sunlight affects plant height, what is the independent variable?",
    options: ["Plant height", "The type of plant", "The amount of sunlight", "The soil quality"],
    correctAnswer: "The amount of sunlight",
    explanation: "The independent variable is the factor that is manipulated (sunlight), while the dependent variable is what is measured (plant height)."
  },
  {
    id: "sci_003",
    topic: "Scientific Method",
    question: "Which step comes first in the scientific method?",
    options: ["Drawing conclusions", "Conducting an experiment", "Formulating a hypothesis", "Making an observation"],
    correctAnswer: "Making an observation",
    explanation: "The scientific process starts with making observations and asking questions about a phenomenon."
  },
  {
    id: "sci_004",
    topic: "Scientific Method",
    question: "Why do scientists repeat their experiments?",
    options: ["To waste time", "To make the data more complicated", "To verify the reliability and accuracy of results", "To change the hypothesis"],
    correctAnswer: "To verify the reliability and accuracy of results",
    explanation: "Repeating experiments ensures that the results are consistent, reliable, and not just random chance."
  }
];

const CIVICS_QUESTIONS: Question[] = [
  {
    id: "civ_001",
    topic: "Civics Foundations",
    question: "How many branches of government are there in the United States?",
    options: ["Two", "Three", "Four", "Five"],
    correctAnswer: "Three",
    explanation: "The United States government has three branches: Legislative, Executive, and Judicial."
  },
  {
    id: "civ_002",
    topic: "Civics Foundations",
    question: "Who is responsible for writing and passing federal laws?",
    options: ["The President", "The Supreme Court", "Congress", "The Cabinet"],
    correctAnswer: "Congress",
    explanation: "Congress forms the Legislative Branch and is responsible for making federal laws."
  },
  {
    id: "civ_003",
    topic: "Civics Foundations",
    question: "What is the supreme law of the United States?",
    options: ["The Declaration of Independence", "The Constitution", "The Articles of Confederation", "The Bill of Rights"],
    correctAnswer: "The Constitution",
    explanation: "The U.S. Constitution is the supreme law of the land."
  },
  {
    id: "civ_004",
    topic: "Civics Foundations",
    question: "What is the primary function of the Judicial Branch?",
    options: ["Enforcing laws", "Making laws", "Interpreting laws and the Constitution", "Declaring war"],
    correctAnswer: "Interpreting laws and the Constitution",
    explanation: "The courts, led by the Supreme Court, interpret laws to see if they align with the Constitution."
  }
];

export const QUESTIONS: Record<string, Question[]> = {
  "Math Foundations": MATH_QUESTIONS,
  "Math Intro": MATH_QUESTIONS,
  
  "Fractions Basics": FRACTIONS_QUESTIONS,
  "Fractions & Decimals": FRACTIONS_QUESTIONS,
  
  "Reading Foundations": READING_QUESTIONS,
  "Reading Intro": READING_QUESTIONS,
  
  "Scientific Method": SCIENCE_QUESTIONS,
  "Science Method Intro": SCIENCE_QUESTIONS,
  
  "Civics Foundations": CIVICS_QUESTIONS,
  "Social Studies Intro": CIVICS_QUESTIONS
};
