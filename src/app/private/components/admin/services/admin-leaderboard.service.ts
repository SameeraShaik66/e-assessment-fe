import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AdminLeaderboardService {

  private readonly BASE_URL =
    `${environment.apiBaseUrl}/api/admin/leaderboard`;

  private readonly EXAM_URL =
    `${environment.apiBaseUrl}/api/admin/exams/options`;

  constructor(private http: HttpClient) {}

  getLeaderboard(
    page: number,
    size: number,
    examId?: number,
    branch?: string,
    search?: string
  ) {
    let params = new HttpParams()
      .set('page', page)
      .set('size', size);

    if (examId !== undefined) params = params.set('examId', examId);
    if (branch) params = params.set('branch', branch);
    if (search) params = params.set('search', search);

    return this.http.get<any>(this.BASE_URL, { params });
  }

  getExamOptions(): Observable<{ id: number; title: string }[]> {
    return this.http.get<{ id: number; title: string }[]>(
      this.EXAM_URL
    );
  }
}
