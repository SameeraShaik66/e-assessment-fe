export interface Question {
  type: string;
  text: string;
  points: number;
  required: boolean;
  options?: any[];
}

export interface Section {
  title: string;
  questions: Question[];
}

export interface QuizCreateRequest {
  title: string;
  description: string;
  category: string | null;
  difficulty: string;
  gradingMode: string;
  timeLimitSeconds: number | null;
  totalMarks: number | null;
  effectiveFrom: Date | null;
  expiresAt: Date | null;
  sections: Section[];
  status?: 'Draft' | 'Published';
}
