import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AuthService, RegisterPayload } from '../../../services/auth.services';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [RouterModule, FormsModule, CommonModule],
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
  loading = false;

  profileFile: File | null = null;
  resumeFile: File | null = null;

  constructor(private router: Router, private auth: AuthService) {}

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
    this.loading = true;

    const payload: RegisterPayload = {
      fullName: this.fullName,
      email: this.email,
      password: this.password,
      mobileNumber: this.mobileNumber,
      collegeName: this.collegeName,
      collegeBranch: this.collegeBranch,
      profilePictureUrl: null,
      resumeUrl: null
    };

    this.auth.register(payload).subscribe({
      next: (res: any) => {
        alert('Account created successfully!');
        this.router.navigate(['/login']);
      },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        alert(err.error?.message || 'Signup failed!');
      }
    });
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }
}
