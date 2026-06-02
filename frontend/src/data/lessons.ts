export interface LessonData {
  content: string;
}

export const LESSONS: Record<string, LessonData> = {
  "Math Foundations": {
    content: "Number sense is the ability to understand numbers and relationships between numbers. It forms the foundation of all mathematical reasoning. By understanding how numbers interact, you can solve more complex equations with ease."
  },
  "Math Intro": {
    content: "Welcome to Math Foundations. In this unit, we will cover the basic arithmetic operators, absolute values, and standard fractions. Mastery of these building blocks is key to unlocking advanced algebraic functions."
  },
  "Fractions & Decimals": {
    content: "Fractions represent parts of a whole, written as a numerator over a denominator. Decimals represent the same fractional values but in base-10 format. Converting between fractions and decimals is a frequent requirement on the GED Math exam."
  },
  "Reading Intro": {
    content: "Welcome to Reasoning Through Language Arts. Passive reading won't help you pass. Active reading—asking yourself what the main idea is and looking for supporting evidence—is your key skill here."
  },
  "Science Method Intro": {
    content: "Science is a system of inquiry based on empirical observation. The scientific method is the engine of science. It involves constructing hypotheses, identifying independent and dependent variables, and drawing conclusions from data tables."
  },
  "Social Studies Intro": {
    content: "Social Studies checks your historical analysis skills. Timelines are highly critical tools. Knowing how to read sequence of events and map documents to their historical periods is the absolute foundation of the exam."
  }
};

export const DEFAULT_LESSON: LessonData = {
  content: "Welcome to this study lesson! Learning consistently builds your core cognitive reasoning and prepares you for success on the exam. Read through the concepts and proceed when you are ready."
};
