import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiService } from '@shared/services/api.service';

export interface StudentProfile {
  mobileNumber: string;
  collegeName: string;
  branchName: string;
  resumeUrl: string;
  resumeUpdatedAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class ProfileService {

  constructor(private http: HttpClient, private apiService: ApiService) {}

  getProfile(): Observable<StudentProfile> {
    return this.apiService.get<StudentProfile>('/api/v1/users/profile');
  }

  updateProfile(profileData: Partial<StudentProfile>): Observable<StudentProfile> {
    return this.apiService.put<StudentProfile>('/api/v1/users/profile', profileData);
  }
}
