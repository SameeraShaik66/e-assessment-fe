import {
  ChangeDetectionStrategy,
  Component,
  ChangeDetectorRef,
  OnInit
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HelpSupportService } from '../../services/help-support.service';
import { MessageModule } from 'primeng/message';

type MessageSeverity = 'success' | 'error';

@Component({
  selector: 'app-help-support',
  standalone: true,
  imports: [CommonModule, FormsModule, MessageModule],
  templateUrl: './help-support.html',
  styleUrls: ['./help-support.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HelpSupportComponent implements OnInit {

  fullName = '';
  email = '';

  subject = '';
  description = '';

  // GLOBAL MESSAGE (BACKEND ONLY)
  showGlobalMessage = false;
  messageText = '';
  messageSeverity: MessageSeverity = 'success';

  // FIELD LEVEL VALIDATION FLAG
  showFieldErrors = false;

  constructor(
    private helpSupportService: HelpSupportService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadUserFromLocalStorage();
  }

  private loadUserFromLocalStorage(): void {
    try {
      const userRaw = localStorage.getItem('user');
      if (!userRaw) return;

      const user = JSON.parse(userRaw);
      this.fullName = user.fullname || '';
      this.email = user.email || '';

      this.cdr.markForCheck();
    } catch (err) {
      console.error('Failed to read user from localStorage', err);
    }
  }

  submitRequest() {
    // reset messages
    this.showGlobalMessage = false;
    this.showFieldErrors = false;

    // FIELD VALIDATION
    if (!this.subject || !this.description) {
      this.showFieldErrors = true;
      this.cdr.markForCheck();
      return;
    }

    const payload = {
      full_name: this.fullName,
      email: this.email,
      feedback_subject: this.subject,
      feedback_message: this.description,
    };

    this.helpSupportService.submitFeedback(payload).subscribe({
      next: (response: any) => {
        this.showBackendMessage(
          response.message || 'Feedback submitted successfully',
          'success'
        );

        this.subject = '';
        this.description = '';
        this.showFieldErrors = false;

        this.cdr.markForCheck();
      },
      error: (error) => {
        this.showBackendMessage(
          error.error?.message || 'Failed to submit feedback',
          'error'
        );
      }
    });
  }

  private showBackendMessage(message: string, severity: MessageSeverity) {
    this.messageText = message;
    this.messageSeverity = severity;
    this.showGlobalMessage = true;
    this.cdr.markForCheck();
  }
}
