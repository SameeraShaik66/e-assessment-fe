export interface ValidationResponse {
  attemptId: number;
  attempted: number;
  markedForReview: number;
  notAttempted: number;
  valid: boolean;
}
