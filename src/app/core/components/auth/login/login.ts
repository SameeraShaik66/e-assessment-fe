import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../services/auth.services';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterModule],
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

  doLogin() {
    this.loading = true;

    this.auth.login({ email: this.email, password: this.password })
      .subscribe({
        next: () => {
          // 🔥 Immediate navigation
          this.router.navigateByUrl('/dashboard');
        },
        error: err => {
          this.loading = false;
          alert(err?.error?.message || 'Login failed');
        }
      });
  }
}
