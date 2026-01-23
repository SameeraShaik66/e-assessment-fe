import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';


@Injectable({
  providedIn: 'root',
})
export class HelpSupportService {

  private readonly API_URL = `https://e-assessment-be.wonderfulrock-27e44155.eastus2.azurecontainerapps.io/api/v1/user-feedback`;

  constructor(private http: HttpClient) {}

  submitFeedback(payload: any) {
    return this.http.post(this.API_URL, payload);
  }
}