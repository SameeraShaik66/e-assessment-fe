import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  authState$: any;

  logout(): void {
    localStorage.removeItem('role');
    localStorage.removeItem('adminToken');
  }

  isAdmin(): boolean {
    return localStorage.getItem('role') === 'ADMIN';
  }
}
