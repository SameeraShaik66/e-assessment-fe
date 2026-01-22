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
    exam?: string,
    branch?: string,
    year?:number,
    search?: string
  ) {
    let params = new HttpParams()
      .set('page', page)
      .set('size', size);

    if (exam!=null) params = params.set('exam', exam);
    if (branch) params = params.set('branch', branch);
    if (year!=null) params = params.set('year', year);
    if (search) params = params.set('search', search);

    const token = localStorage.getItem('accessToken');

    return this.http.get<any>(this.BASE_URL, { params ,headers: {
      Authorization: `Bearer ${token}`
    }});
  }

  getExamOptions(): Observable<{ id: number; title: string }[]> {
    return this.http.get<{ id: number; title: string }[]>(
      this.EXAM_URL
    );
  }
}
