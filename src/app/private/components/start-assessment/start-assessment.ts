import { Component, OnInit } from '@angular/core';
import { QuizService } from '../../../core/services/quiz.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-start-assessment',
  templateUrl: './start-assessment.html',
  styleUrls: ['./start-assessment.scss']
})
export class StartAssessment implements OnInit {

  totalDurationMinutes = 0;
  totalQuestions = 0;
  isAgreed = false;

  constructor(private quizService: QuizService, private router: Router) {}

  ngOnInit(): void {
    this.loadMetadata();
  }

  loadMetadata(): void {
    this.quizService.getQuizMetadata(1).subscribe({
      next: (data) => {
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
    console.log('Start Exam clicked');
     this.router.navigate(['/private/attempt-assessment']);
  }
}
