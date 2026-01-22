import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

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

  private readonly BASE_URL = "https://e-assessment-be.wonderfulrock-27e44155.eastus2.azurecontainerapps.io/api/";

  constructor(private http: HttpClient) {}

  getProfile(): Observable<StudentProfile> {
    const url = `${this.BASE_URL}v1/users/profile`;
    return this.http.get<StudentProfile>(url);
  }

  updateProfile(profileData: Partial<StudentProfile>): Observable<StudentProfile> {
    const url = `${this.BASE_URL}v1/users/profile`;
    return this.http.put<StudentProfile>(url, profileData);
  }
}

