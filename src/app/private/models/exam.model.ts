export type ExamStatus = 'Passed' | 'Failed' | 'In Review';

export interface Exam {
  id: string;
  name: string;
  dateAttempted?: string;
  score?: number | null;
  status: ExamStatus;
}