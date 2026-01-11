import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-verify-otp',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './verify-otp.html',
  styleUrls: ['./verify-otp.scss'],
})
export class VerifyOtp {
  constructor(private router: Router) {}

  verifyOtp() {
    // later: API call
    this.router.navigate(['/reset-password']);
  }
}