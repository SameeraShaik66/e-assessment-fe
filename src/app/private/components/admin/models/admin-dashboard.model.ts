export interface DailyRegistration {
  date: Date;
  count: number;
}

export interface AdminDashboard {
  totalRegistration: number;
  activeExams: number;
  totalSubmissions: number;
  pendingReviews: number;
  dailyRegistrations: DailyRegistration[];
}