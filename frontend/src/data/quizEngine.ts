import { Question, QUESTIONS } from "./questions";

export interface QuizResult {
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  accuracy: number;
  passed: boolean;
}

/**
 * Returns all questions for a topic. If a topic matches one of the mapped names
 * (case-insensitively), returns its question set. Otherwise returns a generic fallback set.
 */
export function getQuestionsByTopic(topic: string): Question[] {
  if (!topic) return [];

  const lowerTopic = topic.trim().toLowerCase();
  
  // Find key that matches
  const matchKey = Object.keys(QUESTIONS).find(
    (key) => key.toLowerCase() === lowerTopic
  );

  if (matchKey && QUESTIONS[matchKey]) {
    return QUESTIONS[matchKey];
  }

  // Fallback generic question set if the topic is not mapped
  return [
    {
      id: "gen_001",
      topic,
      question: `Which of the following is the key learning objective of ${topic}?`,
      options: [
        "Developing foundational understanding and concepts",
        "Memorizing facts without understanding context",
        "Skipping practice exercises entirely",
        "Ignoring feedback on mistakes"
      ],
      correctAnswer: "Developing foundational understanding and concepts",
      explanation: `Foundational understanding is the cornerstone of mastering any subject, including ${topic}.`
    },
    {
      id: "gen_002",
      topic,
      question: `What is the most effective way to study ${topic}?`,
      options: [
        "Consistent daily practice and reviewing explanations",
        "Cramming the night before an assessment",
        "Only reading notes without practicing questions",
        "Relying on luck during exam day"
      ],
      correctAnswer: "Consistent daily practice and reviewing explanations",
      explanation: "Active recall and spaced repetition are scientifically proven to enhance long-term memory retention."
    },
    {
      id: "gen_003",
      topic,
      question: `How should a learner handle incorrect answers on ${topic}?`,
      options: [
        "Read the AI tutor explanation and retry similar problems",
        "Ignore the mistake and move on immediately",
        "Assume the question is incorrect and stop studying",
        "Give up on the entire subject"
      ],
      correctAnswer: "Read the AI tutor explanation and retry similar problems",
      explanation: "Analyzing errors and understanding why a mistake was made builds conceptual mastery."
    }
  ];
}

/**
 * Checks if the selected answer matches the correct answer.
 */
export function checkAnswer(question: Question, selectedAnswer: string) {
  const isCorrect = question.correctAnswer === selectedAnswer;
  return {
    isCorrect,
    explanation: question.explanation
  };
}

/**
 * Calculates quiz results based on checked answers list.
 */
export function calculateQuizResult(answers: { isCorrect: boolean }[]): QuizResult {
  const totalQuestions = answers.length;
  const correctAnswers = answers.filter((a) => a.isCorrect).length;
  const incorrectAnswers = totalQuestions - correctAnswers;
  const accuracy = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;
  const passed = isQuizPassed(accuracy);

  return {
    totalQuestions,
    correctAnswers,
    incorrectAnswers,
    accuracy,
    passed
  };
}

/**
 * Returns true if accuracy is 70% or higher.
 */
export function isQuizPassed(accuracy: number): boolean {
  return accuracy >= 70;
}
