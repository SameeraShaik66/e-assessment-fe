export interface AttemptContext {
  attemptId: number;
  quizId: number;

  examDurationSeconds: number;     // 🔥 backend value
  remainingTimeSeconds: number;    // 🔥 backend value
  startedAt: number;               // 🔥 backend value

  currentQuestionIndex: number;
  activeSectionId: number;

  answers: { [questionId: number]: any };
  markedForReview: number[];

  status: 'IN_PROGRESS' | 'SUBMITTED' | 'GRADED' | 'NOT_STARTED';
  lastSavedAt: number;
  totalQuestions?: number;
}
