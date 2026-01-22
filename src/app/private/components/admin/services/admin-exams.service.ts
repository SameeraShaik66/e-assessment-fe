import { Injectable } from '@angular/core';
import { ApiService } from '@shared/services/api.service';

@Injectable({
  providedIn: 'root'
})
export class AdminExamsService {

  constructor(private api: ApiService) {}

  getExams() {
    return this.api.get<any[]>('/admin/exams');
  }

  getExamById(id: number) {
    return this.api.get<any>(`/admin/exams/${id}`);
  }

  createExam(payload: any) {
    return this.api.post('/admin/exams', payload);
  }

  updateExam(id: number, payload: any) {
    return this.api.put(`/admin/exams/${id}`, payload);
  }

  deleteExam(id: number) {
    return this.api.delete(`/admin/exams/${id}`);
  }
}
