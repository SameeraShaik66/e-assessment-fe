import { Injectable, signal, inject } from '@angular/core';
import type { Exam } from '../models/exam.model';
import { ApiService } from '@shared/services/api.service';
import { map, Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
 
@Injectable({
  providedIn: 'root'
})
export class ExamService {
  private readonly baseUrl = environment.apiBaseUrl;
  private readonly apiService = inject(ApiService);
  private readonly _exams = signal<Exam[]>([]);
  getExamsSignal() {
    return this._exams;
  }
 loadExamHistory(): Observable<Exam[]> {
  const url = `/quiz/attempts/history`;

  return this.apiService.get<any>(url).pipe(
    map(res => {
      const mapped: Exam[] = res.data.map((item: any) => ({
        id: String(item.attemptId),
        name: item.examName,
        dateAttempted: item.dateAttempted,
        score: item.score,
        status: item.status
      }));

      this._exams.set(mapped);
      return mapped;
    })
  );
}

  findById(id: string) {
    return this._exams().find(e => e.id === id) ?? null;
  }
 
  constructor(private http: HttpClient) {}
 
  startOrResumeAttempt(quizId: number) {
    console.log(`Calling backend to start/resume attempt for quizId=${quizId}`);
    return this.http.post<any>(
      `https://e-assessment-be.wonderfulrock-27e44155.eastus2.azurecontainerapps.io/api/v1/quizzes/${quizId}/attempt`,
      {} // body is empty
    );
  }
}
