import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';


@Injectable({
  providedIn: 'root',
})
export class HelpSupportService {

  private readonly API_URL = `${environment.apiBaseUrl}/user-feedback`;

  constructor(private http: HttpClient) {}

  submitFeedback(payload: any) {
    return this.http.post(this.API_URL, payload);
  }
}
