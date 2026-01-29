import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-end-assessment',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './end-assessment.html',
  styleUrls: ['./end-assessment.scss']
})
export class EndAssessment implements OnInit {

  totalQuestions = signal<number>(0);
  answered = signal<number>(0);
  timeTaken = signal<string>('00:00:00');
  submitDate = signal<string>(new Date().toLocaleDateString());

  attemptId!: number;

  constructor(
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    const state = history.state;

    this.attemptId =
      Number(this.route.snapshot.paramMap.get('attemptId')) ||
      state.attemptId;

    if (!this.attemptId) {
      this.goHome();
      return;
    }

    // 🔥 ONLY USE ROUTER STATE (BACKEND VALUE)
    this.totalQuestions.set(state.totalQuestions ?? 0);
    this.answered.set(state.answered ?? 0);
    this.timeTaken.set(state.timeTaken ?? '00:00:00');

    this.submitDate.set(new Date().toLocaleDateString());
  }

  goHome() {
    this.router.navigate(['/private/dashboard']);
  }
}
