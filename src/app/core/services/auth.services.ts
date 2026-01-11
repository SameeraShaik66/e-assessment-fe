import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  mobileNumber: string;
  collegeName: string;
  collegeBranch: string;
  profilePictureUrl: string | null;
  resumeUrl: string | null;
}

@Injectable({ providedIn: 'root' })
export class AuthService {

  private api = environment.apiBaseUrl;

  private loggedInSubject = new BehaviorSubject<boolean>(false);
  isLoggedIn$ = this.loggedInSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {
    this.loggedInSubject.next(!!localStorage.getItem('accessToken'));
  }

  login(data: { email: string; password: string }) {
    return this.http.post<any>(`${this.api}/auth/login`, data).pipe(
      tap(res => {
        localStorage.setItem('accessToken', res.accessToken);
        localStorage.setItem('refreshToken', res.refreshToken);
        localStorage.setItem('user', JSON.stringify(res.user));
        this.loggedInSubject.next(true);
      })
    );
  }

  // ✅ RESTORED REGISTER METHOD
  register(payload: RegisterPayload): Observable<any> {
    return this.http.post<any>(`${this.api}/auth/register`, payload);
  }

  logout() {
    const refreshToken = localStorage.getItem('refreshToken');
    const headers = new HttpHeaders({ 'Refresh-Token': refreshToken || '' });

    this.clearAuth();
    this.loggedInSubject.next(false);
    this.router.navigate(['/login']);

    return this.http.post(`${this.api}/auth/logout`, {}, { headers });
  }

  refreshToken() {
    const refreshToken = localStorage.getItem('refreshToken');
    return this.http.post<any>(`${this.api}/auth/refresh`, {}, {
      headers: { 'Refresh-Token': refreshToken || '' }
    }).pipe(
      tap(res => {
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
}
