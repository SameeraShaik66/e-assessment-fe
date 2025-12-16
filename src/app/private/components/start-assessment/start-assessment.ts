import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-start-assessment',
  standalone: true,
  templateUrl: './start-assessment.html',
  styleUrls: ['./start-assessment.scss']
})
export class StartAssessment {
  isAgreed = false;

  constructor(private router: Router) {}

  onToggleAgreement() {
    this.isAgreed = !this.isAgreed;
  }

  onStartExam() {
    if (!this.isAgreed) return;
    this.router.navigate(['/private/attempt-assessment']);
  }
}
