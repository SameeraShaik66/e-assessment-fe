import {
  Component,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  OnInit
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
 
import { PublishExamService } from '../../../core/services/publish-exam.service';
import {
  QuizStateService,
  QuizFinalPayload
} from '../../services/quiz-state.service';
 
interface ToastMessage {
  type: 'success' | 'error';
  message: string;
  visible: boolean;
}
 
@Component({
  selector: 'app-publish-exam',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './publish-exam.component.html',
  styleUrls: ['./publish-exam.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PublishExamComponent implements OnInit {
 
  examData!: QuizFinalPayload;
  roleLabel = '';
 
  totalQuestions = 0;
  totalMarks = 0;
 
  toast: ToastMessage = {
    type: 'success',
    message: '',
    visible: false
  };
 
  isPublishing = false;
  isSavingDraft = false;
 
  constructor(
    private router: Router,
    private quizStateService: QuizStateService,
    private publishExamService: PublishExamService,
    private cdr: ChangeDetectorRef
  ) {}
 
  ngOnInit(): void {
    this.examData = this.quizStateService.getFinalPayload();
    this.resolveRoleFromCategory();
    this.calculateTotals();
  }
 
  /* ROLE */
  private resolveRoleFromCategory(): void {
    if (!this.examData?.category) {
      this.roleLabel = '—';
      return;
    }
 
    const category = String(this.examData.category).toLowerCase();
 
    if (category.includes('front')) this.roleLabel = 'Frontend Developer';
    else if (category.includes('back')) this.roleLabel = 'Backend Developer';
    else if (category.includes('full')) this.roleLabel = 'Full Stack Developer';
    else if (category.includes('data')) this.roleLabel = 'Data Scientist';
    else if (category.includes('tech')) this.roleLabel = 'Technical';
    else if (category.includes('apt')) this.roleLabel = 'Aptitude Test';
    else if (category.includes('verbal')) this.roleLabel = 'Verbal Test';
    else if (category.includes('other')) this.roleLabel = 'Other Tests';
    else if (category.includes('qa') || category.includes('test')) this.roleLabel = 'QA Engineer';
    else this.roleLabel = '—';
  }
 
  /* TOTAL QUESTIONS + MARKS */
  private calculateTotals(): void {
  this.totalQuestions = 0;
  this.totalMarks = 0;
 
  if (!this.examData?.sections) return;
 
  this.examData.sections.forEach((section: any) => {
 
    // TOTAL QUESTIONS
    if (section.questions) {
      this.totalQuestions += section.questions.length;
    }
 
    // TOTAL MARKS
    const questionsCount = section.questions?.length || 0;
    const marksPerQuestion = section.marksPerQuestion || 0;
 
    this.totalMarks += questionsCount * marksPerQuestion;
  });
 
  this.cdr.markForCheck();
}
 
  /* DATE */
  formatDate(dateValue: string | null): string {
    if (!dateValue) return '—';
 
    return new Date(dateValue).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  }
 
  /* NAVIGATION */
  navigateTo(path: string): void {
    this.router.navigateByUrl(path);
  }
 
  onEditDetails(): void {
    this.router.navigate(['/admin/create-quiz']);
  }
 
  goPrevious(): void {
    this.router.navigate(['/admin/exam-preview']);
  }
 
  /* PAYLOAD */
  private preparePayload(): any {
    const raw = this.quizStateService.getFinalPayload();
 
    return {
      ...raw,
      sections: raw.sections.map(section => ({
        title: section.title,
        shuffleQuestions: section.shuffleQuestions,
        questions: section.questions
      }))
    };
  }
 
  /* TOAST */
  private showToast(type: 'success' | 'error', message: string): void {
    this.toast = { type, message, visible: true };
    this.cdr.markForCheck();
 
    setTimeout(() => {
      this.toast.visible = false;
      this.cdr.markForCheck();
 
      if (type === 'success') {
        this.quizStateService.clear();
        this.router.navigate(['/admin/exams']);
      }
    }, 4000);
  }
 
  /* SAVE DRAFT */
  onSaveDraft(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
 
    if (this.isSavingDraft || this.isPublishing) return;
 
    const payload = this.preparePayload();
 
    if (!payload.title || !payload.title.trim()) {
      this.showToast('error', 'Quiz title is required to save draft');
      return;
    }
 
    this.isSavingDraft = true;
    this.cdr.markForCheck();
 
    this.publishExamService.saveDraft(payload).subscribe({
      next: () => {
        this.showToast('success', 'Draft saved successfully');
        this.isSavingDraft = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.showToast('error', 'Failed to save draft');
        this.isSavingDraft = false;
        this.cdr.markForCheck();
      }
    });
  }
 
  /* PUBLISH */
  onPublish(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
 
    if (this.isPublishing || this.isSavingDraft) return;
 
    const payload = this.preparePayload();
 
    if (!payload.title || !payload.sections?.length) {
      this.showToast('error', 'Please complete all required fields before publishing');
      return;
    }
 
    this.isPublishing = true;
    this.cdr.markForCheck();
 
    this.publishExamService.publishExam(payload).subscribe({
      next: () => {
        this.showToast('success', 'Quiz published successfully');
        this.isPublishing = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.showToast('error', 'Failed to publish quiz');
        this.isPublishing = false;
        this.cdr.markForCheck();
      }
    });
  }
}