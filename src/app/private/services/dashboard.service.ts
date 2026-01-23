import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export interface DashboardResponse {
  stats: {
    totalAttempts: number;
    bestPerformance: string;
  };
  recentAttempts: {
    attemptId: number;
    examName: string;
    dateAttempted: string;
    dateSubmitted: string;
    score: string;
    status: string;
    category: string;
  }[];
  upcomingQuizzes: {
    id: number;
    title: string;
    description: string;
    category: string;
    timeLimitSeconds: number;
    questionCount: number;
    effectiveFrom: string;
    expiresAt: string | null;
  }[];
}

@Injectable({ providedIn: 'root' })
export class DashboardService {

  private readonly API_URL = `${environment.apiBaseUrl}/api/v1/dashboard/user`;

  private readonly _dashboard = signal<DashboardResponse | null>(null);
  readonly dashboardSignal = this._dashboard.asReadonly();

  constructor(private http: HttpClient) {}

  loadDashboard() {
    this.http.get<DashboardResponse>(this.API_URL).subscribe({
      next: (res) => this._dashboard.set(res),
      error: (err) => console.error('Dashboard API failed', err)
    });
  }
}
