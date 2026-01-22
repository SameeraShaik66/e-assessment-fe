export interface QuizCreateRequest {

  title: string;
  description: string;

  category: string | null;
  difficulty: string;
  gradingMode: string;

  duration: number | null;
  totalMarks: number | null;

  effectiveFrom: Date | null;
  expiresAt: Date | null;

  status: 'Draft' | 'Published';
}