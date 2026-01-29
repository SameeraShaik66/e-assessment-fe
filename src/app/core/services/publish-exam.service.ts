import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PublishExamService {

  private readonly BASE_URL = 'https://e-assessment-be.wonderfulrock-27e44155.eastus2.azurecontainerapps.io/api/v1/admin/createQuiz';
  private readonly PUBLISH_URL = `${this.BASE_URL}/publish`;

  constructor(private http: HttpClient) {}

  saveDraft(payload: any): Observable<any> {
    console.log(' Saving draft', payload);
    return this.http.post(this.BASE_URL, payload);
  }

  publishExam(payload: any): Observable<any> {
    console.log(' Publishing exam', payload);
    return this.http.post(this.PUBLISH_URL, payload);
  }
}