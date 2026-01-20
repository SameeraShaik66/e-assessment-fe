import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { ApiService } from '@shared/services/api.service';

export interface QuizMetadataUI {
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
  description: string;
  category: string;
  timeLimitSeconds: number;
  questionCount: number;
  effectiveFrom: string;
  expiresAt: string;
}

interface QuizSearchApiResponse {
  data: QuizSearchResponse[];
}

@Injectable({
  providedIn: 'root'
})
export class QuizService {

  private readonly base_Url: string;

  constructor(private http: HttpClient, private apiService: ApiService) {
    this.base_Url = this.apiService.baseUrl;
  }

  getQuizMetadata(quizId: number): Observable<QuizMetadataUI> {
    return this.http
      .get<any>(`${this.base_Url}/v1/quizzes/${quizId}/metadata`)
      .pipe(
        map((res: any) => ({
          title: res.title,
          totalDurationMinutes: Math.floor(res.durationSeconds / 60),
          totalQuestions: res.totalQuestions
        }))
      );
  }

  searchQuizzes(
    params?: QuizSearchParams
  ): Observable<QuizSearchResponse[]> {

    const url = `${this.base_Url}/v1/quizzes/search`;

    let httpParams = new HttpParams();
    if (params?.search) httpParams = httpParams.set('search', params.search);
    if (params?.status) httpParams = httpParams.set('status', params.status);
    if (params?.page !== undefined) httpParams = httpParams.set('page', params.page.toString());
    if (params?.limit !== undefined) httpParams = httpParams.set('limit', params.limit.toString());

    return this.http
      .get<QuizSearchApiResponse>(url, { params: httpParams })
      .pipe(map((res: QuizSearchApiResponse) => res.data));
  }
}
