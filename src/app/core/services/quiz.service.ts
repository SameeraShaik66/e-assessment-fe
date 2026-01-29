import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
 
export interface QuizMetadataUI {
  title: string;
  totalDurationMinutes: number;
  totalQuestions: number;
}

export interface QuizSearchResponse {
  id: number;
  title: string;
  category: string;
  effectiveFrom: string;
  expiresAt: string;
  timeLimitSeconds: number;
  questionCount: number;
}
 
@Injectable({
  providedIn: 'root'
})
export class QuizService {
 
  private readonly BASE_URL =
    'https://e-assessment-be.wonderfulrock-27e44155.eastus2.azurecontainerapps.io';
 
  constructor(private http: HttpClient) {}
 
  getQuizMetadata(quizId: number): Observable<QuizMetadataUI> {
    return this.http
      .get<any>(`${this.BASE_URL}/v1/quizzes/${quizId}/metadata`)
      .pipe(
        map((res: any) => ({
          title: res.title,
          totalDurationMinutes: Math.floor(res.durationSeconds / 60),
          totalQuestions: res.totalQuestions
        }))
      );
  }

  searchQuizzes(): Observable<QuizSearchResponse[]> {
    return this.http.get<QuizSearchResponse[]>(`${this.BASE_URL}/v1/quizzes`);
  }
}