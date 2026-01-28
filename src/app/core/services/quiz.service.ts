import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { ApiService } from '@shared/services/api.service';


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
  isAttempted: boolean;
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

  constructor(private http: HttpClient, private apiService: ApiService) {}
 
  getQuizMetadata(quizId: number): Observable<QuizMetadataUI> {
    return this.apiService
      .get<any>(`/api/v1/quizzes/${quizId}/metadata`)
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

    let httpParams = new HttpParams();
    if (params?.search) httpParams = httpParams.set('search', params.search);
    if (params?.status) httpParams = httpParams.set('status', params.status);
    if (params?.page !== undefined) httpParams = httpParams.set('page', params.page.toString());
    if (params?.limit !== undefined) httpParams = httpParams.set('limit', params.limit.toString());

    const url = httpParams.keys().length > 0 ? `/api/v1/quizzes/search?${httpParams.toString()}` : `/api/v1/quizzes/search`;

    return this.apiService
      .get<QuizSearchApiResponse>(url)
      .pipe(
        map(res => res.data)
      );

  }
}