import { Component, computed, inject } from '@angular/core';
import { CardModule } from 'primeng/card';
import { ProgressBarModule } from 'primeng/progressbar';
import { ExamService } from '../../../services/exam.service';

@Component({
  selector: 'app-dashboard-top',
  standalone: true,
  imports: [CardModule, ProgressBarModule],
  templateUrl: './dashboard-top.html',
  styleUrls: ['./dashboard-top.scss'],
})
export class DashboardTop {

  private readonly examService = inject(ExamService);

  userName = 'Ananya';   // later we can make this dynamic

  private readonly exams = this.examService.getExamsSignal();

  // Total Attempts
  totalAttempts = computed(() => this.exams().length);

  // Best Performance
  bestPerformance = computed(() => {
    const scores = this.exams()
      .map(e => e.score)
      .filter((s): s is number => s !== null && s !== undefined);

    return scores.length ? Math.max(...scores) : 0;
  });
}
