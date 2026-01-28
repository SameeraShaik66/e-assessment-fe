import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastService } from '../../../services/toast.service';
import { AuthService } from '../../../services/auth.services';

@Component({
  selector: 'app-verify-otp',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './verify-otp.html',
  styleUrls: ['./verify-otp.scss'],
})
export class VerifyOtp {

  otp = '';
  loading = false;
  email = localStorage.getItem('fp_email');

  constructor(
    private auth: AuthService,
    private router: Router,
    private toast: ToastService
  ) {}

  verifyOtp() {
    if (!this.email || !this.otp) {
      this.toast.warning('OTP is required');
      return;
    }

    this.loading = true;

    this.auth.verifyOtp(this.email, this.otp).subscribe({
      next: (resetToken: string) => {
        localStorage.setItem('fp_token', resetToken);
        this.router.navigate(['/reset-password']);
      },
      error: (err) => {
        this.toast.error(err.error?.message || 'Invalid OTP');
        this.loading = false;
      }
    });
  }
}
