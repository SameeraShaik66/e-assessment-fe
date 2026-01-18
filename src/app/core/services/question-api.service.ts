import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_URLS } from '../constants/question-api.constants';

@Injectable({ providedIn: 'root' })
export class QuestionApiService {

  private baseUrl = API_URLS.QUIZZES;

  constructor(private http: HttpClient) {}

  getQuiz(quizId: number) {
    return this.http.get(`${this.baseUrl}/${quizId}`);
  }
}
