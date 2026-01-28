import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, tap } from 'rxjs';
import { Router } from '@angular/router';
import { environment } from '../../../environments/environment';
 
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
  getLoggedInUserDetails() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }
 
  private api = environment.apiBaseUrl;
 
  private loggedIn$ = new BehaviorSubject<boolean>(false);
  private user$ = new BehaviorSubject<any>(null);
 
  constructor(private http: HttpClient, private router: Router) {
    this.restoreSession();
  }
 
  /* ========= LOGIN ========= */
  login(data: { email: string; password: string }) {
    return this.http.post<any>(`${this.api}/api/v1/auth/login`, data).pipe(
      tap(res => this.handleAuthSuccess(res))
    );
  }
 
  /* ========= SIGNUP ========= */
  register(payload: RegisterPayload) {
    return this.http.post(`${this.api}/api/v1/auth/register`, payload);
  }
 
  /* ========= LOGOUT ========= */
  logout() {
    const refreshToken = localStorage.getItem('refreshToken');
    const headers = new HttpHeaders({ 'Refresh-Token': refreshToken || '' });
 
    return this.http.post(`${this.api}/api/v1/auth/logout`, {}, { headers }).pipe(
      tap(() => this.forceLogout())
    );
  }

  /* ================= FORGOT PASSWORD ================= */

forgotPassword(email: string) {
  return this.http.post(
    `${this.api}/api/v1/auth/forgot-password`,
    { email }
  );
}

verifyOtp(email: string, otp: string) {
  return this.http.post<string>(
    `${this.api}/api/v1/auth/verify-otp`,
    { email, otp }
  );
}

resetPassword(token: string, newPassword: string) {
  return this.http.post(
    `${this.api}/api/v1/auth/reset-password`,
    {
      token,
      newPassword
    }
  );
}

 
  /* ========= SESSION ========= */
  private handleAuthSuccess(res: any) {
    localStorage.setItem('accessToken', res.accessToken);
    localStorage.setItem('refreshToken', res.refreshToken);
    localStorage.setItem('user', JSON.stringify(res.user));
 
    this.loggedIn$.next(true);
    this.user$.next(res.user);
  }
 
  private restoreSession() {
    const token = localStorage.getItem('accessToken');
    const user = localStorage.getItem('user');
 
    if (!token || !user || this.isTokenExpired(token)) {
      this.forceLogout(false);
      return;
    }
 
    this.loggedIn$.next(true);
    this.user$.next(JSON.parse(user));
  }
 
  private isTokenExpired(token: string): boolean {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return Date.now() > payload.exp * 1000;
    } catch {
      return true;
    }
  }
 
  forceLogout(redirect = true) {
    localStorage.clear();
    this.loggedIn$.next(false);
    this.user$.next(null);
    if (redirect) this.router.navigate(['/home']);
  }
 
  /* ========= HELPERS ========= */
  isAuthenticated() {
    return this.loggedIn$.value;
  }
 
  authState$() {
    return this.loggedIn$.asObservable();
  }
 
  getUser$() {
    return this.user$.asObservable();
  }
 
  getAccessToken() {
    return localStorage.getItem('accessToken');
  }
}
 
 