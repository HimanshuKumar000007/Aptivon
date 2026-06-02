import { RoadmapTemplate } from "./types";

export const BEGINNER_MATH: RoadmapTemplate = {
  examType: "GED",
  phase: "Phase 1: Foundation Building",
  subject: "MATH",
  level: "BEGINNER",
  estimatedWeeks: 5,
  missions: [
    {
      id: "bmath_01",
      title: "Math Foundations",
      topics: ["Number sense", "Basic operations", "Place value", "Ordering numbers"],
      difficulty: "Easy",
      timeMinutes: 15,
      xp: 20,
      unlocksNext: "bmath_02",
      description: "Start from the very basics of numbers. This mission builds the foundation everything else depends on."
    },
    {
      id: "bmath_02",
      title: "Fractions Basics",
      topics: ["Adding fractions", "Subtracting fractions", "Multiplying fractions", "Dividing fractions"],
      difficulty: "Easy",
      timeMinutes: 15,
      xp: 25,
      unlocksNext: "bmath_03",
      description: "Fractions appear in over 30% of GED Math questions. Master them here before moving forward."
    },
    {
      id: "bmath_03",
      title: "Percentages",
      topics: ["Converting fractions to percentages", "Percentage word problems", "Discounts and tax", "Percent change"],
      difficulty: "Medium",
      timeMinutes: 15,
      xp: 30,
      unlocksNext: "bmath_04",
      description: "Percentages are tested heavily in real-world GED math scenarios. This mission connects math to everyday life."
    },
    {
      id: "bmath_04",
      title: "Linear Equations",
      topics: ["Solving for x", "One-step equations", "Two-step equations", "Word problems with equations"],
      difficulty: "Medium",
      timeMinutes: 15,
      xp: 35,
      unlocksNext: "bmath_05",
      description: "Linear equations are the single most tested topic in GED Math. This mission targets your highest-impact weak spot."
    },
    {
      id: "bmath_05",
      title: "GED Math Mini Mock",
      topics: ["All Math Foundations topics", "Mixed difficulty questions", "Timed exam simulation"],
      difficulty: "Hard",
      timeMinutes: 30,
      xp: 150,
      unlocksNext: "INTERMEDIATE_MATH",
      description: "Test everything you have learned under real GED conditions. Completing this unlocks Intermediate Math."
    }
  ]
};

export const BEGINNER_READING: RoadmapTemplate = {
  examType: "GED",
  phase: "Phase 1: Foundation Building",
  subject: "READING",
  level: "BEGINNER",
  estimatedWeeks: 5,
  missions: [
    {
      id: "bread_01",
      title: "Reading Foundations",
      topics: ["Active reading techniques", "How to approach a passage", "Identifying key sentences", "Reading for purpose"],
      difficulty: "Easy",
      timeMinutes: 15,
      xp: 20,
      unlocksNext: "bread_02",
      description: "Most students read passively and miss key details. This mission teaches you how to read the GED way."
    },
    {
      id: "bread_02",
      title: "Main Idea",
      topics: ["Finding the central idea", "Supporting details", "Topic sentences", "Summarizing passages"],
      difficulty: "Easy",
      timeMinutes: 15,
      xp: 25,
      unlocksNext: "bread_03",
      description: "Every GED reading passage has one main idea. This mission trains you to find it in under 60 seconds."
    },
    {
      id: "bread_03",
      title: "Vocabulary in Context",
      topics: ["Context clues", "Word meaning from passage", "Academic vocabulary", "Tone and connotation"],
      difficulty: "Medium",
      timeMinutes: 15,
      xp: 30,
      unlocksNext: "bread_04",
      description: "You do not need to memorize thousands of words. This mission teaches you how to figure out any word from context."
    },
    {
      id: "bread_04",
      title: "Inference and Author Purpose",
      topics: ["Reading between the lines", "Author's purpose and tone", "Drawing conclusions", "Evidence-based answers"],
      difficulty: "Medium",
      timeMinutes: 15,
      xp: 35,
      unlocksNext: "bread_05",
      description: "Inference questions are the hardest in GED Reading. This mission gives you a reliable strategy to answer them every time."
    },
    {
      id: "bread_05",
      title: "GED Reading Mini Mock",
      topics: ["All Reading Foundations topics", "Mixed passage types", "Timed exam simulation"],
      difficulty: "Hard",
      timeMinutes: 30,
      xp: 150,
      unlocksNext: "INTERMEDIATE_READING",
      description: "Test everything you have learned under real GED conditions. Completing this unlocks Intermediate Reading."
    }
  ]
};

export const BEGINNER_SCIENCE: RoadmapTemplate = {
  examType: "GED",
  phase: "Phase 1: Foundation Building",
  subject: "SCIENCE",
  level: "BEGINNER",
  estimatedWeeks: 5,
  missions: [
    {
      id: "bsci_01",
      title: "Scientific Method",
      topics: ["Hypothesis formation", "Experiments and variables", "Control groups", "Drawing conclusions from data"],
      difficulty: "Easy",
      timeMinutes: 15,
      xp: 20,
      unlocksNext: "bsci_02",
      description: "The GED Science test is not about memorizing facts. It tests your ability to think like a scientist. Start here."
    },
    {
      id: "bsci_02",
      title: "Life Science",
      topics: ["Cell structure and function", "Ecosystems and food chains", "Human body systems", "Genetics basics"],
      difficulty: "Easy",
      timeMinutes: 15,
      xp: 25,
      unlocksNext: "bsci_03",
      description: "Life Science makes up about 40% of the GED Science test. This mission covers the most tested topics in this category."
    },
    {
      id: "bsci_03",
      title: "Physical Science",
      topics: ["Motion and forces", "Energy types and transfer", "Atoms and molecules", "Basic chemical reactions"],
      difficulty: "Medium",
      timeMinutes: 15,
      xp: 30,
      unlocksNext: "bsci_04",
      description: "Physical Science concepts appear across many GED questions. This mission focuses on the patterns, not the memorization."
    },
    {
      id: "bsci_04",
      title: "Data Interpretation",
      topics: ["Reading graphs and charts", "Interpreting tables", "Identifying trends", "Comparing scientific data"],
      difficulty: "Medium",
      timeMinutes: 15,
      xp: 35,
      unlocksNext: "bsci_05",
      description: "Almost every Science question on the GED includes a graph, chart, or table. This mission is your highest-impact Science skill."
    },
    {
      id: "bsci_05",
      title: "GED Science Mini Mock",
      topics: ["All Science Foundations topics", "Mixed question types", "Timed exam simulation"],
      difficulty: "Hard",
      timeMinutes: 30,
      xp: 150,
      unlocksNext: "INTERMEDIATE_SCIENCE",
      description: "Test everything you have learned under real GED conditions. Completing this unlocks Intermediate Science."
    }
  ]
};

export const BEGINNER_SOCIAL: RoadmapTemplate = {
  examType: "GED",
  phase: "Phase 1: Foundation Building",
  subject: "SOCIAL",
  level: "BEGINNER",
  estimatedWeeks: 5,
  missions: [
    {
      id: "bsoc_01",
      title: "Civics Foundations",
      topics: ["Constitution basics", "Government structure", "Rights and responsibilities", "Amendments"],
      difficulty: "Easy",
      timeMinutes: 15,
      xp: 20,
      unlocksNext: "bsoc_02",
      description: "Civics is the foundation of GED Social Studies. Understanding how government works unlocks every other topic."
    },
    {
      id: "bsoc_02",
      title: "US History",
      topics: ["Key historical events", "Causes and effects", "Major time periods", "Important figures"],
      difficulty: "Easy",
      timeMinutes: 15,
      xp: 25,
      unlocksNext: "bsoc_03",
      description: "US History questions test your reasoning about events, not dates. This mission teaches the GED pattern for history questions."
    },
    {
      id: "bsoc_03",
      title: "Geography",
      topics: ["Map reading", "World regions", "Human geography", "Physical geography"],
      difficulty: "Medium",
      timeMinutes: 15,
      xp: 30,
      unlocksNext: "bsoc_04",
      description: "Geography questions on the GED combine maps with reasoning. This mission gives you the tools to answer both types."
    },
    {
      id: "bsoc_04",
      title: "Economics Basics",
      topics: ["Supply and demand", "Trade and markets", "Personal finance", "Government and economy"],
      difficulty: "Medium",
      timeMinutes: 15,
      xp: 35,
      unlocksNext: "bsoc_05",
      description: "Economics is the most practical subject on the GED. These concepts apply directly to everyday financial decisions."
    },
    {
      id: "bsoc_05",
      title: "GED Social Studies Mini Mock",
      topics: ["All Social Studies Foundations topics", "Mixed question types", "Timed exam simulation"],
      difficulty: "Hard",
      timeMinutes: 30,
      xp: 150,
      unlocksNext: "INTERMEDIATE_SOCIAL",
      description: "Test everything you have learned under real GED conditions. Completing this unlocks Intermediate Social Studies."
    }
  ]
};

export const INTERMEDIATE_MATH: RoadmapTemplate = {
  examType: "GED",
  phase: "Phase 2: Core Mastery",
  subject: "MATH",
  level: "INTERMEDIATE",
  estimatedWeeks: 5,
  missions: [
    {
      id: "imath_01",
      title: "Algebra Core",
      topics: ["Multi-step equations", "Inequalities", "Solving systems of equations", "Substitution method"],
      difficulty: "Medium",
      timeMinutes: 20,
      xp: 40,
      unlocksNext: "imath_02",
      description: "You already know basic equations. Now we go deeper — multi-step problems and inequalities are where most intermediate students lose points."
    },
    {
      id: "imath_02",
      title: "Geometry Essentials",
      topics: ["Area and perimeter", "Volume of 3D shapes", "Angles and triangles", "Pythagorean theorem"],
      difficulty: "Medium",
      timeMinutes: 20,
      xp: 45,
      unlocksNext: "imath_03",
      description: "Geometry makes up 25% of GED Math. This mission covers every geometry formula you need and teaches when to use each one."
    },
    {
      id: "imath_03",
      title: "Graphs and Functions",
      topics: ["Reading coordinate planes", "Plotting points", "Slope and y-intercept", "Linear vs nonlinear graphs"],
      difficulty: "Medium",
      timeMinutes: 20,
      xp: 50,
      unlocksNext: "imath_04",
      description: "Every GED Math test includes graph questions. This mission makes reading and interpreting graphs automatic for you."
    },
    {
      id: "imath_04",
      title: "Word Problem Mastery",
      topics: ["Translating words into equations", "Rate and ratio problems", "Distance, time, and speed", "Multi-step real world problems"],
      difficulty: "Hard",
      timeMinutes: 20,
      xp: 55,
      unlocksNext: "imath_05",
      description: "Word problems are where intermediate students get stuck. This mission gives you a step-by-step strategy for any word problem on the GED."
    },
    {
      id: "imath_05",
      title: "GED Math Core Mock",
      topics: ["Algebra, geometry, and graphs combined", "Word problems under time pressure", "Calculator and non-calculator sections"],
      difficulty: "Hard",
      timeMinutes: 30,
      xp: 175,
      unlocksNext: "ADVANCED_MATH",
      description: "A full intermediate-level mock exam. Completing this tells you exactly which topics still need work before Advanced Math."
    }
  ]
};

export const INTERMEDIATE_READING: RoadmapTemplate = {
  examType: "GED",
  phase: "Phase 2: Core Mastery",
  subject: "READING",
  level: "INTERMEDIATE",
  estimatedWeeks: 5,
  missions: [
    {
      id: "iread_01",
      title: "Extended Text Analysis",
      topics: ["Analyzing longer passages", "Identifying argument structure", "Comparing two texts", "Point of view analysis"],
      difficulty: "Medium",
      timeMinutes: 20,
      xp: 40,
      unlocksNext: "iread_02",
      description: "GED Reading passages are long and dense. This mission trains you to break them down quickly without losing the meaning."
    },
    {
      id: "iread_02",
      title: "Grammar and Language",
      topics: ["Subject-verb agreement", "Pronoun usage", "Comma rules", "Sentence structure correction"],
      difficulty: "Medium",
      timeMinutes: 20,
      xp: 45,
      unlocksNext: "iread_03",
      description: "The Language Arts test includes grammar questions that test very specific rules. This mission covers every rule that appears on the GED."
    },
    {
      id: "iread_03",
      title: "Evidence Based Writing",
      topics: ["Finding evidence in a passage", "Supporting claims with quotes", "Evaluating argument strength", "Identifying logical fallacies"],
      difficulty: "Medium",
      timeMinutes: 20,
      xp: 50,
      unlocksNext: "iread_04",
      description: "The GED tests whether you can support answers with evidence from the text. This mission makes evidence selection fast and accurate."
    },
    {
      id: "iread_04",
      title: "Extended Response Writing",
      topics: ["Understanding the writing prompt", "Building a thesis statement", "Paragraph structure", "Introduction and conclusion writing"],
      difficulty: "Hard",
      timeMinutes: 20,
      xp: 55,
      unlocksNext: "iread_05",
      description: "The Extended Response is the 45-minute essay on the GED. This mission gives you the exact structure that scores highest."
    },
    {
      id: "iread_05",
      title: "GED Reading Core Mock",
      topics: ["Mixed passage types", "Grammar questions", "Evidence-based questions", "Timed conditions"],
      difficulty: "Hard",
      timeMinutes: 30,
      xp: 175,
      unlocksNext: "ADVANCED_READING",
      description: "A full intermediate-level Reading mock. This shows exactly where your reading and writing skills stand before Advanced."
    }
  ]
};

export const INTERMEDIATE_SCIENCE: RoadmapTemplate = {
  examType: "GED",
  phase: "Phase 2: Core Mastery",
  subject: "SCIENCE",
  level: "INTERMEDIATE",
  estimatedWeeks: 5,
  missions: [
    {
      id: "isci_01",
      title: "Advanced Life Science",
      topics: ["DNA and heredity", "Evolution and natural selection", "Photosynthesis and respiration", "Nervous and endocrine systems"],
      difficulty: "Medium",
      timeMinutes: 20,
      xp: 40,
      unlocksNext: "isci_02",
      description: "You know the basics of life science. Now we go deeper into the biological processes that appear most on the GED test."
    },
    {
      id: "isci_02",
      title: "Advanced Physical Science",
      topics: ["Newton's laws of motion", "Electricity and magnetism", "Waves and light", "Chemical bonding"],
      difficulty: "Medium",
      timeMinutes: 20,
      xp: 45,
      unlocksNext: "isci_03",
      description: "Physical science at the intermediate level requires applying formulas to real scenarios. This mission makes those applications automatic."
    },
    {
      id: "isci_03",
      title: "Earth and Space Science",
      topics: ["Plate tectonics", "Weather and climate", "Solar system and universe", "Earth's resources"],
      difficulty: "Medium",
      timeMinutes: 20,
      xp: 50,
      unlocksNext: "isci_04",
      description: "Earth and Space Science is the most underestimated section. Students who prepare here pick up easy points that others miss."
    },
    {
      id: "isci_04",
      title: "Scientific Reasoning and Experiments",
      topics: ["Analyzing experimental design", "Identifying flaws in experiments", "Cause and effect in science", "Using data to support conclusions"],
      difficulty: "Hard",
      timeMinutes: 20,
      xp: 55,
      unlocksNext: "isci_05",
      description: "The GED tests your ability to reason about science, not just recall facts. This mission is your highest-impact Science skill at this level."
    },
    {
      id: "isci_05",
      title: "GED Science Core Mock",
      topics: ["Life, physical, and earth science combined", "Data interpretation under time pressure", "Experiment analysis questions"],
      difficulty: "Hard",
      timeMinutes: 30,
      xp: 175,
      unlocksNext: "ADVANCED_SCIENCE",
      description: "A full intermediate Science mock. Your results tell the system exactly which science topics to target in Advanced."
    }
  ]
};

export const INTERMEDIATE_SOCIAL: RoadmapTemplate = {
  examType: "GED",
  phase: "Phase 2: Core Mastery",
  subject: "SOCIAL",
  level: "INTERMEDIATE",
  estimatedWeeks: 5,
  missions: [
    {
      id: "isoc_01",
      title: "Advanced Civics",
      topics: ["Legislative process", "Checks and balances", "Supreme Court cases", "Civil rights and liberties"],
      difficulty: "Medium",
      timeMinutes: 20,
      xp: 40,
      unlocksNext: "isoc_02",
      description: "Advanced civics goes beyond the basics of government into how laws are actually made and challenged. These questions appear heavily on the GED."
    },
    {
      id: "isoc_02",
      title: "World History and Global Events",
      topics: ["World War I and II", "Cold War and its effects", "Colonialism and independence movements", "Modern global conflicts"],
      difficulty: "Medium",
      timeMinutes: 20,
      xp: 45,
      unlocksNext: "isoc_03",
      description: "GED Social Studies includes world history alongside US history. This mission covers the global events that appear most on the test."
    },
    {
      id: "isoc_03",
      title: "Economics in Depth",
      topics: ["Fiscal and monetary policy", "Inflation and recession", "International trade", "Economic systems comparison"],
      difficulty: "Medium",
      timeMinutes: 20,
      xp: 50,
      unlocksNext: "isoc_04",
      description: "Economics questions at the intermediate level require understanding cause and effect in economic systems. This mission makes those connections clear."
    },
    {
      id: "isoc_04",
      title: "Primary Source Analysis",
      topics: ["Reading historical documents", "Interpreting political cartoons", "Analyzing speeches and letters", "Identifying bias in sources"],
      difficulty: "Hard",
      timeMinutes: 20,
      xp: 55,
      unlocksNext: "isoc_05",
      description: "The GED uses real historical documents as source material. This mission trains you to quickly extract meaning from any primary source."
    },
    {
      id: "isoc_05",
      title: "GED Social Studies Core Mock",
      topics: ["Civics, history, and economics combined", "Primary source questions", "Timed exam simulation"],
      difficulty: "Hard",
      timeMinutes: 30,
      xp: 175,
      unlocksNext: "ADVANCED_SOCIAL",
      description: "A full intermediate Social Studies mock. Completing this unlocks the final Advanced phase before your real exam."
    }
  ]
};

export const ADVANCED_MATH: RoadmapTemplate = {
  examType: "GED",
  phase: "Phase 3: Exam Readiness",
  subject: "MATH",
  level: "ADVANCED",
  estimatedWeeks: 4,
  missions: [
    {
      id: "amath_01",
      title: "Quadratic Equations",
      topics: ["Factoring quadratics", "Quadratic formula", "Graphing parabolas", "Real world quadratic problems"],
      difficulty: "Hard",
      timeMinutes: 15,
      xp: 60,
      unlocksNext: "amath_02",
      description: "Quadratic equations are the most advanced algebra topic on the GED. Mastering this puts you ahead of 80% of test takers."
    },
    {
      id: "amath_02",
      title: "Statistics and Probability",
      topics: ["Mean, median, and mode", "Reading box plots and histograms", "Basic probability", "Counting and combinations"],
      difficulty: "Hard",
      timeMinutes: 15,
      xp: 65,
      unlocksNext: "amath_03",
      description: "Statistics questions appear in every GED Math test. This mission covers every statistics concept tested at the advanced level."
    },
    {
      id: "amath_03",
      title: "Advanced Word Problems",
      topics: ["Multi-step percent problems", "Rate, work, and mixture problems", "Geometry word problems", "Algebraic reasoning in context"],
      difficulty: "Hard",
      timeMinutes: 15,
      xp: 70,
      unlocksNext: "amath_04",
      description: "At the advanced level, every question is a word problem. This mission drills the most complex scenarios so nothing surprises you on exam day."
    },
    {
      id: "amath_04",
      title: "Speed and Accuracy Drill",
      topics: ["Timed problem sets", "Eliminating wrong answers fast", "Calculator strategy", "Checking answers under pressure"],
      difficulty: "Hard",
      timeMinutes: 15,
      xp: 75,
      unlocksNext: "amath_05",
      description: "You know the math. Now we train your speed. This mission simulates the time pressure of the real GED Math section."
    },
    {
      id: "amath_05",
      title: "GED Math Full Simulation",
      topics: ["All Math topics at full difficulty", "Calculator and non-calculator sections", "Real GED format and timing", "Score prediction"],
      difficulty: "Hard",
      timeMinutes: 45,
      xp: 200,
      unlocksNext: "EXAM_READY_MATH",
      description: "This is as close to the real GED Math test as possible. Your score here predicts your actual exam result. You are ready."
    }
  ]
};

export const ADVANCED_READING: RoadmapTemplate = {
  examType: "GED",
  phase: "Phase 3: Exam Readiness",
  subject: "READING",
  level: "ADVANCED",
  estimatedWeeks: 4,
  missions: [
    {
      id: "aread_01",
      title: "Complex Text Analysis",
      topics: ["Analyzing rhetoric and persuasion", "Comparing conflicting viewpoints", "Evaluating argument quality", "Understanding complex sentence structures"],
      difficulty: "Hard",
      timeMinutes: 15,
      xp: 60,
      unlocksNext: "aread_02",
      description: "Advanced GED Reading passages use complex language and argumentation. This mission trains you to navigate them quickly and confidently."
    },
    {
      id: "aread_02",
      title: "Advanced Grammar Mastery",
      topics: ["Parallel structure", "Modifier placement", "Complex sentence revision", "Transition words and logical flow"],
      difficulty: "Hard",
      timeMinutes: 15,
      xp: 65,
      unlocksNext: "aread_03",
      description: "Grammar at the advanced level goes beyond basic rules into sentence logic and flow. These are the questions that separate passing from failing scores."
    },
    {
      id: "aread_03",
      title: "Extended Response Mastery",
      topics: ["Writing a high-scoring thesis", "Building paragraphs with evidence", "Counterargument and rebuttal", "Editing for clarity and precision"],
      difficulty: "Hard",
      timeMinutes: 15,
      xp: 70,
      unlocksNext: "aread_04",
      description: "The Extended Response is worth 20% of your Language Arts score. This mission trains you to write a top-scoring essay in 45 minutes or less."
    },
    {
      id: "aread_04",
      title: "Speed Reading Drill",
      topics: ["Reading long passages in under 3 minutes", "Answering questions without rereading", "Skimming for key information", "Time management across all question types"],
      difficulty: "Hard",
      timeMinutes: 15,
      xp: 75,
      unlocksNext: "aread_05",
      description: "Time is the biggest enemy in GED Reading. This mission trains your reading speed so you finish every section with time to spare."
    },
    {
      id: "aread_05",
      title: "GED Reading Full Simulation",
      topics: ["Full-length mixed passages", "Grammar and language questions", "Extended response writing", "Real GED format and timing"],
      difficulty: "Hard",
      timeMinutes: 45,
      xp: 200,
      unlocksNext: "EXAM_READY_READING",
      description: "A complete GED Language Arts simulation. Your performance here tells you exactly where you stand before the real exam."
    }
  ]
};

export const ADVANCED_SCIENCE: RoadmapTemplate = {
  examType: "GED",
  phase: "Phase 3: Exam Readiness",
  subject: "SCIENCE",
  level: "ADVANCED",
  estimatedWeeks: 4,
  missions: [
    {
      id: "asci_01",
      title: "Complex Data Analysis",
      topics: ["Multi-variable graphs", "Conflicting data sources", "Statistical trends in science", "Predicting outcomes from data"],
      difficulty: "Hard",
      timeMinutes: 15,
      xp: 60,
      unlocksNext: "asci_02",
      description: "Advanced GED Science questions always include complex data. This mission trains you to extract the right information from any graph or table instantly."
    },
    {
      id: "asci_02",
      title: "Experimental Design Mastery",
      topics: ["Identifying independent and dependent variables", "Spotting experimental flaws", "Designing controlled experiments", "Evaluating scientific conclusions"],
      difficulty: "Hard",
      timeMinutes: 15,
      xp: 65,
      unlocksNext: "asci_03",
      description: "The GED tests your ability to critique and design experiments. Students who master this section gain 10 or more points on their final score."
    },
    {
      id: "asci_03",
      title: "Applied Science Reasoning",
      topics: ["Applying scientific concepts to new scenarios", "Connecting biology, chemistry, and physics", "Real-world science problem solving", "Environmental and health science applications"],
      difficulty: "Hard",
      timeMinutes: 15,
      xp: 70,
      unlocksNext: "asci_04",
      description: "The GED presents science in real-world contexts you have never seen before. This mission trains you to apply what you know to completely new situations."
    },
    {
      id: "asci_04",
      title: "Timed Science Drill",
      topics: ["Answering data questions in under 90 seconds", "Eliminating wrong answers by logic", "Managing time across all science topics", "High difficulty mixed question sets"],
      difficulty: "Hard",
      timeMinutes: 15,
      xp: 75,
      unlocksNext: "asci_05",
      description: "Speed and accuracy together. This mission pushes your science reasoning to exam-level pace so test day feels familiar."
    },
    {
      id: "asci_05",
      title: "GED Science Full Simulation",
      topics: ["All Science topics at full difficulty", "Complex data and experiment questions", "Real GED format and timing", "Score prediction"],
      difficulty: "Hard",
      timeMinutes: 45,
      xp: 200,
      unlocksNext: "EXAM_READY_SCIENCE",
      description: "A complete GED Science simulation built to match the real test exactly. Your score here is your most accurate readiness prediction."
    }
  ]
};

export const ADVANCED_SOCIAL: RoadmapTemplate = {
  examType: "GED",
  phase: "Phase 3: Exam Readiness",
  subject: "SOCIAL",
  level: "ADVANCED",
  estimatedWeeks: 4,
  missions: [
    {
      id: "asoc_01",
      title: "Constitutional Analysis",
      topics: ["Interpreting constitutional amendments", "Landmark Supreme Court decisions", "Comparing historical and modern law", "Rights in conflict scenarios"],
      difficulty: "Hard",
      timeMinutes: 15,
      xp: 60,
      unlocksNext: "asoc_02",
      description: "Advanced civics requires interpreting legal documents and court decisions. This mission trains you to analyze the Constitution the way the GED tests it."
    },
    {
      id: "asoc_02",
      title: "Historical Causation and Change",
      topics: ["Causes and long-term effects of major events", "Continuity and change over time", "Comparing historical perspectives", "Evaluating historical significance"],
      difficulty: "Hard",
      timeMinutes: 15,
      xp: 65,
      unlocksNext: "asoc_03",
      description: "Advanced history questions ask you to explain WHY events happened and what changed as a result. This mission makes historical reasoning automatic."
    },
    {
      id: "asoc_03",
      title: "Advanced Economic Analysis",
      topics: ["Reading economic graphs and indicators", "Cause and effect in economic policy", "Comparing economic systems", "Global economic relationships"],
      difficulty: "Hard",
      timeMinutes: 15,
      xp: 70,
      unlocksNext: "asoc_04",
      description: "Economic analysis is the hardest Social Studies skill on the GED. This mission gives you a framework to answer any economic question confidently."
    },
    {
      id: "asoc_04",
      title: "Document Based Questions",
      topics: ["Analyzing multiple primary sources together", "Identifying author bias and purpose", "Comparing perspectives across documents", "Building arguments from historical evidence"],
      difficulty: "Hard",
      timeMinutes: 15,
      xp: 75,
      unlocksNext: "asoc_05",
      description: "The hardest Social Studies questions combine multiple documents. This mission trains you to handle them quickly and accurately."
    },
    {
      id: "asoc_05",
      title: "GED Social Studies Full Simulation",
      topics: ["All Social Studies topics at full difficulty", "Primary source and document analysis", "Real GED format and timing", "Score prediction"],
      difficulty: "Hard",
      timeMinutes: 45,
      xp: 200,
      unlocksNext: "EXAM_READY_SOCIAL",
      description: "A complete GED Social Studies simulation. Finishing this means you have completed the full AptivonAI roadmap and are ready for your exam."
    }
  ]
};

export type RoadmapTemplateKey =
  | "BEGINNER_MATH"
  | "BEGINNER_READING"
  | "BEGINNER_SCIENCE"
  | "BEGINNER_SOCIAL"
  | "INTERMEDIATE_MATH"
  | "INTERMEDIATE_READING"
  | "INTERMEDIATE_SCIENCE"
  | "INTERMEDIATE_SOCIAL"
  | "ADVANCED_MATH"
  | "ADVANCED_READING"
  | "ADVANCED_SCIENCE"
  | "ADVANCED_SOCIAL";

// Strongly typed dictionary containing all 12 templates
export const ROADMAP_TEMPLATES: Record<RoadmapTemplateKey, RoadmapTemplate> = {
  BEGINNER_MATH,
  BEGINNER_READING,
  BEGINNER_SCIENCE,
  BEGINNER_SOCIAL,
  INTERMEDIATE_MATH,
  INTERMEDIATE_READING,
  INTERMEDIATE_SCIENCE,
  INTERMEDIATE_SOCIAL,
  ADVANCED_MATH,
  ADVANCED_READING,
  ADVANCED_SCIENCE,
  ADVANCED_SOCIAL
};

/**
 * Returns a template for the given key.
 * Throws a developer-friendly error if the key doesn't exist.
 */
export function getRoadmapTemplate(key: string): RoadmapTemplate {
  if (!hasTemplate(key)) {
    throw new Error(
      `[RoadmapTemplates] Template for key "${key}" does not exist. Available keys: ${getAvailableTemplates().join(", ")}`
    );
  }
  return ROADMAP_TEMPLATES[key as RoadmapTemplateKey];
}

/**
 * Returns all available template keys.
 */
export function getAvailableTemplates(): string[] {
  return Object.keys(ROADMAP_TEMPLATES);
}

/**
 * Returns true if the template exists, false otherwise.
 */
export function hasTemplate(key: string): boolean {
  return Object.prototype.hasOwnProperty.call(ROADMAP_TEMPLATES, key);
}
