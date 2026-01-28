import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';

import { QuizService } from '../../../core/services/quiz.service';
import { ExamService } from '../../services/exam.service';
import { AttemptStateService } from '../../services/attempt-state.service';
import { AttemptContext } from '../../models/attempt-context.model';

@Component({
  selector: 'app-start-assessment',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './start-assessment.html',
  styleUrls: ['./start-assessment.scss']
})
export class StartAssessment implements OnInit {

  quizTitle = '';
  totalDurationMinutes = 0;
  totalQuestions = 0;
  isAgreed = false;
  quizId: number = 1;

  isLoading = true; // 👈 START WITH LOADER ON

  constructor(
    private quizService: QuizService,
    private examService: ExamService,
    private attemptState: AttemptStateService,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.quizId = params['id'] ? +params['id'] : 1;
      this.loadMetadata();
    });
  }

  loadMetadata(): void {
    this.isLoading = true; // 👈 ENSURE LOADER ON

    this.quizService.getQuizMetadata(this.quizId).subscribe({
      next: data => {
        this.quizTitle = data.title;
        this.totalDurationMinutes = data.totalDurationMinutes;
        this.totalQuestions = data.totalQuestions;
        this.isLoading = false; // 👈 METADATA READY
      },
      error: err => {
        console.error('Failed to load quiz metadata', err);
        this.isLoading = false;
        this.router.navigate(['/private/dashboard']);
      }
    });
  }


  onToggleAgreement(): void {
    this.isAgreed = !this.isAgreed;
  }

  // ------------------------------
  // Start / Resume Exam
  // ------------------------------
  onStartExam(): void {
    if (!this.isAgreed || this.isLoading) return;

    this.isLoading = true;

    const existingAttempt = this.attemptState.getCurrentAttempt();

    // ✅ Resume existing attempt
    if (existingAttempt && existingAttempt.quizId === this.quizId) {
      if (
        existingAttempt.status === 'SUBMITTED' ||
        existingAttempt.remainingTimeSeconds <= 0
      ) {
        this.isLoading = false;
        alert('This attempt has already been submitted or time has expired.');
        this.router.navigate(['/private/end-assessment'], {
          state: { attemptId: existingAttempt.attemptId }
        });
        return;
      }

      this.router.navigate(['/private/attempt-assessment']);
      return;
    }

    // ✅ Start new attempt
    this.examService.startOrResumeAttempt(this.quizId).subscribe({
      next: res => {
        const attemptContext: AttemptContext = {
          attemptId: res.attemptId,
          quizId: res.quizId,
          currentQuestionIndex: 0,
          answers: {},
          markedForReview: [],
          remainingTimeSeconds: res.remainingTimeInSeconds ?? 0,
          status: res.status,
          startedAt: new Date(res.startedAt).getTime(),
          lastSavedAt: Date.now(),
          activeSectionId: res.activeSectionId ?? 1,
          examDurationSeconds: 0
        };

        this.attemptState.setAttempt(attemptContext);
        this.router.navigate(['/private/attempt-assessment']);
      },
      error: err => {
        console.error('Failed to start exam', err);
        this.isLoading = false;
        alert('Unable to start exam. Please try again.');
      }
    });
  }
}
