export interface SubmitResponse {
  attemptId: number;
  status: 'SUBMITTED';
  submittedAt: string;
  stats: {
    attempted: number;
    markedForReview: number;
    notAttempted: number;
  };
   timeTakenSeconds: number; 
}
