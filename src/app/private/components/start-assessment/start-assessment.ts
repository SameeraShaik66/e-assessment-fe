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
  quizId: number = 1;

  constructor(private quizService: QuizService, private router: Router, private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.quizId = params['id'] ? +params['id'] : 1;
      this.loadMetadata();
    });
  }

  loadMetadata(): void {
    this.quizService.getQuizMetadata(this.quizId).subscribe({
      next: (data) => {
        this.examTitle = data.title; // ✅ Changed from quizTitle to examTitle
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
    this.router.navigate(['/private/attempt-assessment', this.quizId]);
  }
}