import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../services/auth.services';
import { ToastService } from '@core/services/toast.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './forgot-password.html',
  styleUrls: ['./forgot-password.scss'],
})
export class ForgotPassword {

  email = '';
  loading = false;

  constructor(
    private auth: AuthService,
    private router: Router,
    private toast: ToastService
  ) {}

  sendOtp() {
    if (!this.email) {
      this.toast.error('Email is required');
      return;
    }

    this.loading = true;

    this.auth.forgotPassword(this.email).subscribe({
      next: () => {
        localStorage.setItem('fp_email', this.email); // TEMP
        this.router.navigate(['/verify-otp']);
      },
      error: (err) => {
        this.toast.error(err.error?.message || 'Failed to send OTP');
        this.loading = false;
      }
    });
  }
}
