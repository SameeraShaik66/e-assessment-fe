import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { QuizService } from '../../../core/services/quiz.service';

@Component({
  selector: 'app-start-assessment',
  templateUrl: './start-assessment.html',
  styleUrls: ['./start-assessment.scss']
})
export class StartAssessment implements OnInit {

  examTitle = '';
  totalDurationMinutes = 0;
  totalQuestions = 0;
  isAgreed = false;

  private quizId!: number;

  constructor(
    private quizService: QuizService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const quizIdParam = this.route.snapshot.queryParamMap.get('quizId');

    if (!quizIdParam) {
      console.error('Quiz ID missing in route');
      return;
    }

    this.quizId = Number(quizIdParam);
    this.loadMetadata();
  }

  loadMetadata(): void {
    this.quizService.getQuizMetadata(this.quizId).subscribe({
      next: (data) => {
        this.examTitle = data.title;
        this.totalDurationMinutes = data.totalDurationMinutes;
        this.totalQuestions = data.totalQuestions;
      },
      error: (err) => {
        console.error('Failed to load quiz metadata', err);
      }
    });
  }

  onToggleAgreement(): void {
    this.isAgreed = !this.isAgreed;
  }

  onStartExam(): void {
    this.router.navigate(['/private/attempt-assessment'], {
      queryParams: { quizId: this.quizId }
    });
  }
}
