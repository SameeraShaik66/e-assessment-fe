import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { AdminProfile } from '../models/admin-profile.model';
import { Observable } from 'rxjs';
@Injectable({ providedIn: 'root' })
export class AdminProfileService {
  private apiUrl = '/api/admin/profile';

  constructor(private http: HttpClient) {}

  getProfile() {
    return this.http.get<AdminProfile>(this.apiUrl);
  }

  uploadResume(file: File) {
    const fd = new FormData();
    fd.append('resume', file);
    return this.http.post(`${this.apiUrl}/resume`, fd);
  }

  downloadResume() {
    return this.http.get(`${this.apiUrl}/resume`, { responseType: 'blob' });
  }
}

