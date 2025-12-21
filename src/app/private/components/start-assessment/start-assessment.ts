import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-start-assessment',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  templateUrl: './start-assessment.html',
  styleUrls: ['./start-assessment.scss']
})
export class StartAssessment implements OnInit {

  isAgreed = false;

  totalDurationMinutes = 0;
  totalQuestions = 0;

  private readonly API_URL =
    'https://e-assessment-be.wonderfulrock-27e44155.eastus2.azurecontainerapps.io/api/v1/quizzes/1/metadata';

  constructor(
    private router: Router,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    console.log('StartAssessment component loaded');
    this.fetchMetadata();
  }

  fetchMetadata(): void {
    console.log('fetchMetadata called');

    this.http.get<any>(this.API_URL).subscribe({
      next: (res) => {
        console.log('API RESPONSE:', res);
        this.totalDurationMinutes = Math.floor(res.durationSeconds / 60);
        this.totalQuestions = res.totalQuestions;
      },
      error: (err) => {
        console.error('API ERROR:', err);
      }
    });
  }

  onToggleAgreement(): void {
    this.isAgreed = !this.isAgreed;
  }

  onStartExam(): void {
    if (!this.isAgreed) return;
    this.router.navigate(['/private/attempt-assessment']);
  }
}