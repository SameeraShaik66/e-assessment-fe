import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
 
export interface QuizMetadataUI {
  title: string;
  totalDurationMinutes: number;
  totalQuestions: number;
}
 
@Injectable({
  providedIn: 'root'
})
export class QuizService {
 
  private readonly BASE_URL =
    'https://e-assessment-be.wonderfulrock-27e44155.eastus2.azurecontainerapps.io';
 
  constructor(private http: HttpClient) {}
 
  getQuizMetadata(quizId: number): Observable<QuizMetadataUI> {
    const url = `${this.BASE_URL}/api/v1/quizzes/${quizId}/metadata`;
 
    return this.http.get<any>(url).pipe(
      map(res => ({
        title: res.title, // mapped from API
        totalDurationMinutes: Math.floor(res.durationSeconds / 60),
        totalQuestions: res.totalQuestions
      }))
    );
  }
}