import { Injectable } from '@angular/core';
import { ApiService } from '@shared/services/api.service';

@Injectable({
  providedIn: 'root'
})
export class AdminExamsService {

  constructor(private api: ApiService) {}

  
  getExams(status = 'All'){
    return this.api.get<any>(
      '/v1/admin/examManagement',
      {
        status
      }
    );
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
    return this.api.delete(`/v1/admin/deleteQuiz?id=${id}`);
  }

  editExam(id: number) {
    return this.api.get<any>(`/v1/admin/editQuiz?id=${id}`);
  }

  publishExam(id: number) {
    return this.api.put('/v1/admin/changeQuizStatus', {
      id: id,
      publish: true
    });
  }

  draftExam(id: number) {
    return this.api.put('/v1/admin/changeQuizStatus', {
      id: id,
      publish: false
    });
  }
}
