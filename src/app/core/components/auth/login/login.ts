import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../services/auth.services';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../../services/toast.service';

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
  loginSuccess = false; 

  constructor(private auth: AuthService, private router: Router, private toast: ToastService) {}

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  loginUser() {
    if (!this.email || !this.password) {
      this.toast.warning('Please enter email and password');
      return;
    }

    this.loading = true;

    this.auth.login({ email: this.email, password: this.password })
      .subscribe({
        next: () => {
  this.loading = false;

  this.toast.success('Login successful');

  this.router.navigate(['/private/dashboard']);
},
error: (err) => {
  this.loading = false;
  this.toast.error(err?.error?.message || 'Login failed');
}
  });
  }
}