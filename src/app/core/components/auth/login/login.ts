import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../services/auth.services';
import { CommonModule } from '@angular/common';
 
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterModule, FormsModule, CommonModule],
  templateUrl: './login.html',
  styleUrls: ['./login.scss'],
})
export class Login {
 
  email = '';
  password = '';
  showPassword = false;
  loading = false;
 
  constructor(private auth: AuthService, private router: Router) {}
 
  togglePassword() {
    this.showPassword = !this.showPassword;
  }
 
  loginUser() {
    if (!this.email || !this.password) {
      alert('Email and password are required');
      return;
    }
 
    this.loading = true;
 
    this.auth.login({ email: this.email, password: this.password })
      .subscribe({
        next: (res) => {
          this.loading = false;
          this.router.navigate(['/private/dashboard']);
          localStorage.setItem('accessToken', res.accessToken);
          localStorage.setItem('user', JSON.stringify(res.user));
        },
        error: (err) => {
          this.loading = false;
          alert(err?.error?.message || 'Login failed');
        }
      });
  }
}
 
 
 