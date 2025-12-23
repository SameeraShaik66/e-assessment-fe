import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { APP_API } from '../constants/app.constants';

@Injectable({
  providedIn: 'root'
})
export class QuizService {

  constructor(private http: HttpClient) {}

  getQuizMetadata(quizId: number): Observable<any> {
    const url = `${APP_API.BASE_URL}/quizzes/${quizId}/metadata`;
    return this.http.get<any>(url);
  }
}
