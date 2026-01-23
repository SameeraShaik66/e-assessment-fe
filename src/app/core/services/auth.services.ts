import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { tap } from 'rxjs/operators';
import { Router } from '@angular/router';
export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  mobileNumber: string;
  collegeName?: string | null;
  collegeBranch?: string | null;
  profilePictureUrl?: string | null;
  resumeUrl?: string | null;
}
@Injectable({ providedIn: 'root' })
export class AuthService {
  private api = environment.apiBaseUrl;
  constructor(private http: HttpClient, private router: Router) {}
  login(data: { email: string; password: string }) {
    return this.http.post<any>(`${this.api}/api/v1/auth/login`, data).pipe(
      tap((res) => {
        localStorage.setItem('accessToken', res.accessToken);
        localStorage.setItem('refreshToken', res.refreshToken);
        localStorage.setItem('user', JSON.stringify(res.user));
      })
    );
  }
  register(data: RegisterPayload) {
    return this.http.post<any>(`${this.api}/api/v1/auth/register`, data);
  }
  logout() {
    const refreshToken = localStorage.getItem('refreshToken');
    const headers = new HttpHeaders({ 'Refresh-Token': refreshToken || '' });
    return this.http.post(`${this.api}/api/v1/auth/logout`, {}, { headers }).pipe(
      tap(() => {
        this.clearAuth();
        this.router.navigate(['/login']);
      })
    );
  }
  refreshToken() {
    const refreshToken = localStorage.getItem('refreshToken');
    const headers = new HttpHeaders({ 'Refresh-Token': refreshToken || '' });
    return this.http.post<any>(`${this.api}/api/v1/auth/refresh`, {}, { headers }).pipe(
      tap((res) => {
        localStorage.setItem('accessToken', res.accessToken);
        localStorage.setItem('refreshToken', res.refreshToken);
      })
    );
  }
  clearAuth() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  }
  isAuthenticated(): boolean {
    return !!localStorage.getItem('accessToken');
  }
  getLoggedInUserDetails() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }
  getAccessToken() {
    return localStorage.getItem('accessToken');
  }
  initializeAuth() {
  const refreshToken = localStorage.getItem('refreshToken');

  if (!refreshToken) {
    return null;
  }

  return this.refreshToken();
}

}
