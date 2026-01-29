export interface AdminExam {
  id: number;
  title: string;
  status: string;
  type: string;
  startDate: string;
  candidates: number;

  statusSeverity?: 'success' | 'warning' | 'danger';
}