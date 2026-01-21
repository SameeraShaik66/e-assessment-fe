import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

interface ExamConfig {
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  examDuration: number;
}

@Component({
  selector: 'app-exam-configuration',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './exam-configuration.component.html',
  styleUrl: './exam-configuration.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ExamConfigurationComponent {

  constructor(private router: Router) {}

  config = signal<ExamConfig>({
    shuffleQuestions: true,
    shuffleOptions: false,
    examDuration: 90
  });

  navigateTo(path: string): void {
    this.router.navigateByUrl(path);
  }

  goPrevious(): void {
    this.router.navigateByUrl('/private/add-questions');
  }

  goNext(): void {
    this.router.navigateByUrl('/private/review-publish');
  }
}