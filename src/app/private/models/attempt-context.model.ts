export interface AttemptContext {
  attemptId: number;
  quizId: number;

  examDurationSeconds: number;
  remainingTimeSeconds: number;
  startedAt: number;

  currentQuestionIndex: number;
  activeSectionId: number;

  answers: { [questionId: number]: any };
  markedForReview: number[];

  // 🔥 ADD THIS
  questionStatuses?: { [key: number]: 'white' | 'red' | 'green' | 'yellow' };

  status: 'IN_PROGRESS' | 'SUBMITTED' | 'GRADED' | 'NOT_STARTED';
  lastSavedAt: number;
  totalQuestions?: number;
}
