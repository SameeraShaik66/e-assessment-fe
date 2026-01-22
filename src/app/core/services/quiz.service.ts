import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
 



export interface QuizMetadataUI {
  durationSeconds: number;
  title: string;
  totalDurationMinutes: number;
  totalQuestions: number;
}

export interface QuizSearchParams {
  search?: string;
  status?: string;
  page?: number;
  limit?: number;
}

export interface QuizSearchResponse {
  id: number;
  title: string;
  category: string;
  difficulty: string;
  timeLimitSeconds: number;
  questionCount: number;
  effectiveFrom: string;
  expiresAt: string;
}
 interface QuizSearchApiResponse {
  durationSeconds: any;
  title: any;
  totalQuestions: any;
  data: QuizSearchResponse[];
}
@Injectable({
  providedIn: 'root'
})
export class QuizService {

private readonly BASE_URL =
    'https://e-assessment-be.wonderfulrock-27e44155.eastus2.azurecontainerapps.io/api/v1';

  constructor(private http: HttpClient) {}
 
  getQuizMetadata(quizId: number): Observable<QuizMetadataUI> {
    return this.http
      .get<any>(`${this.BASE_URL}/quizzes/${quizId}/metadata`)
      .pipe(
        map((res: any) => ({
          durationSeconds: res.durationSeconds,
          title: res.title,
          totalDurationMinutes: Math.floor(res.durationSeconds / 60),
          totalQuestions: res.totalQuestions
        }))
      );
  }


  searchQuizzes(
    params?: QuizSearchParams
  ): Observable<QuizSearchResponse[]> {

    const url = `${this.BASE_URL}/quizzes/search`;

    let httpParams = new HttpParams();
    if (params?.search) httpParams = httpParams.set('search', params.search);
    if (params?.status) httpParams = httpParams.set('status', params.status);
    if (params?.page !== undefined) httpParams = httpParams.set('page', params.page.toString());
    if (params?.limit !== undefined) httpParams = httpParams.set('limit', params.limit.toString());

    return this.http
      .get<QuizSearchApiResponse>(url, { params: httpParams })
      .pipe(
        map(res => res.data)
      );

  }
}