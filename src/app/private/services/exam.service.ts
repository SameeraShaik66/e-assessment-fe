import { Injectable, signal, inject } from '@angular/core';
import type { Exam } from '../models/exam.model';
import { ApiService } from '@shared/services/api.service';
import { map, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ExamService {
  private readonly apiService = inject(ApiService);
  private readonly _exams = signal<Exam[]>([]);
  getExamsSignal() {
    return this._exams;
  }
 loadExamHistory(): Observable<Exam[]> {
  const url = `/v1/quiz/attempts/history`;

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
}
