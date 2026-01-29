import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';
import { ApiService } from '@shared/services/api.service';
import { QuizCreateRequest } from '../models/quiz.model';
import { QuizEditResponse } from '@private/models/quiz-edit.model';

@Injectable({
  providedIn: 'root'
})
export class QuizService {
  constructor(private api: ApiService) {}

  saveDraft(payload: QuizCreateRequest): Observable<any> {
    console.log('Mock Save Draft API', payload);

    return of({
      success: true,
      message: 'Draft saved successfully',
      data: payload
    }).pipe(delay(500));
  }

  publishQuiz(payload: QuizCreateRequest): Observable<any> {
    console.log('Mock Publish API', payload);

    return of({
      success: true,
      message: 'Quiz published successfully',
      data: payload
    }).pipe(delay(500));
  }

  getQuizById(id: number): Observable<QuizEditResponse> {
    return this.api.get<QuizEditResponse>(`/v1/quizzes/${id}`);
  }
}
