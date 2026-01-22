import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
@Component({
  selector: 'app-end-assessment',
  standalone: true,
  templateUrl: './end-assessment.html',
  styleUrls: ['./end-assessment.scss'],
})
export class EndAssessment {
  @Input() totalQuestions = 50;
  @Input() answered = 48;
  @Input() timeTaken = '1h 15m';
  constructor(private router: Router) {}
  goHome() {
    this.router.navigate(['/private/dashboard']); 
  }
}
