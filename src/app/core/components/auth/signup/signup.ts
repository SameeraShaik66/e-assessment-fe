import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
 import { ToastService } from '../../../services/toast.service';
import { AuthService, RegisterPayload } from '../../../services/auth.services';
 
@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [RouterModule, CommonModule, FormsModule],
  templateUrl: './signup.html',
  styleUrls: ['./signup.scss'],
})
export class Signup {
 
  fullName = '';
  email = '';
  mobileNumber = '';
  collegeName = '';
  collegeBranch = '';
  password = '';
 
  showPassword = false;
 
  profileFile: File | null = null;
  resumeFile: File | null = null;
 
  constructor(
    private auth: AuthService,
    private router: Router,
    private toast: ToastService
  ) {}
 
  togglePassword() {
    this.showPassword = !this.showPassword;
  }
 
  onProfileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      this.profileFile = input.files[0];
    }
  }
 
  onResumeSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      this.resumeFile = input.files[0];
    }
  }
 
  createAccount() {
    if (!this.fullName || !this.email || !this.password || !this.mobileNumber) {
      this.toast.warning('Please fill all required fields');
      return;
    }
 
    const payload: RegisterPayload = {
      fullName: this.fullName,
      email: this.email,
      password: this.password,
      mobileNumber: this.mobileNumber,
      collegeName: this.collegeName || null,
      collegeBranch: this.collegeBranch || null,
      profilePictureUrl: null,
      resumeUrl: null
    };
 
    this.auth.register(payload).subscribe({
      next: () => {
        this.toast.success('Registration successful. Please login.');

        this.router.navigate(['/login']);
      },
      error: (err) => {
        this.toast.error(err?.error?.message || 'Registration failed');
      }
    });
  }
 
  goToLogin() {
    this.router.navigate(['/login']);
  }
}
 
 