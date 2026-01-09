@Injectable({ providedIn: 'root' })
export class QuestionApiService {

  private baseUrl = 'https://e-assessment-be.wonderfulrock-27e44155.eastus2.azurecontainerapps.io/api/v1/quizzes/2';

  constructor(private http: HttpClient) {}

  // GET /api/v1/quizzes/1
  getQuiz(quizId: number) {
    return this.http.get(`${this.baseUrl}`);
  }
}
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';