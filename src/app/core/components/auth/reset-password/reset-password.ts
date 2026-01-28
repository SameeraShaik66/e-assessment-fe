import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../services/auth.services';
 import { ToastService } from '../../../services/toast.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reset-password.html',
  styleUrls: ['./reset-password.scss'],
})
export class ResetPassword {

  newPassword = '';
  confirmPassword = '';
  showPassword = false;
  loading = false;

  private token = localStorage.getItem('fp_token');

  constructor(
    private auth: AuthService,
    private router: Router,
    private toast: ToastService
  ) {}

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  resetPassword() {
    if (!this.token) {
      this.toast.error('Invalid or expired token');
      this.router.navigate(['/forgot-password']);
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      this.toast.error('Passwords do not match');
      return;
    }

    this.loading = true;

    this.auth.resetPassword(this.token, this.newPassword).subscribe({
      next: () => {
        localStorage.removeItem('fp_email');
        localStorage.removeItem('fp_token');

        this.toast.success('Password reset successful');
        this.router.navigate(['/login']);
      },
      error: (err) => {
        this.toast.error(err.error?.message || 'Reset failed');
        this.loading = false;
      }
    });
  }
}
