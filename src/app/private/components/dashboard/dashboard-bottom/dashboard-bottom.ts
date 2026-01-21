import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DashboardService } from '../../../services/dashboard.service';

@Component({
  selector: 'app-dashboard-bottom',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard-bottom.html',
  styleUrls: ['./dashboard-bottom.scss']
})
export class DashboardBottom {

  private dashboardService = inject(DashboardService);
  private dashboard = this.dashboardService.dashboardSignal;

  constructor(private router: Router) {}

  upcomingExams = computed(
    () => this.dashboard()?.upcomingQuizzes ?? []
  );

  recentExams = computed(
    () => this.dashboard()?.recentAttempts ?? []
  );

  startExam(exam: any) {
    this.router.navigate(['/private/start-assessment'], {
      queryParams: { quizId: exam.id }
    });
  }

  viewDetails(exam: any) {
    this.router.navigate(['/private/exams'], {
      queryParams: { quizId: exam.id }
    });
  }

  viewResults(exam: any) {
    this.router.navigate(['/private/my-results'], {
      queryParams: { attemptId: exam.attemptId }
    });
  }
}
