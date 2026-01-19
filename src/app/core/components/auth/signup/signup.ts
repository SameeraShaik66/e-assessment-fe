import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService, RegisterPayload } from '../../../services/auth.services';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [RouterModule, FormsModule, CommonModule],
  templateUrl: './signup.html',
  styleUrls: ['./signup.scss'],
})
export class Signup {

  showPassword = false;
  loading = false;

  fullName = '';
  email = '';
  password = '';
  mobileNumber = '';
  collegeName = '';
  collegeBranch = '';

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
