export interface QuizEditResponse {
  startDate: string | number | Date;
  id: number;
  title: string;
  description: string;
  category: string;
  difficulty: 'BEGINNER' | 'MEDIUM' | 'ADVANCED';
  gradingMode: 'AUTO' | 'MANUAL';
  totalMarks: number; 
  timeLimitSeconds: number;
  effectiveFrom: string;
  expiresAt: string;
}