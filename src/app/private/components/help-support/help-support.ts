import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-help-support',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './help-support.html',
  styleUrls: ['./help-support.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HelpSupportComponent {
  // TODO: Replace hardcoded user details with logged-in user data
  // once authentication/user profile API integration is finalized.
  fullName = 'Ananya Sharma';
  email = 'ananya.sharma@email.com';

  subject = '';
  description = '';

  submitRequest() {
    const payload = {
      full_name: this.fullName,
      email: this.email,
      feedback_subject: this.subject,
      feedback_message: this.description,
    };

    console.log('Help & Support Payload:', payload);

    // TODO: integrate backend API call here
  }
}
