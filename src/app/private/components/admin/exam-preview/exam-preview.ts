import { Component, OnInit } from '@angular/core';
 
import { Router } from '@angular/router';
 
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { DividerModule } from 'primeng/divider';
 
import { QuizStateService, QuizFinalPayload } from '../../../services/quiz-state.service';
@Component({
  standalone: true,
  selector: 'app-exam-preview',
  imports: [
    ButtonModule,
    CardModule,
    DividerModule
  ],
  templateUrl: './exam-preview.html',
  styleUrls: ['./exam-preview.scss']
})
export class ExamPreview implements OnInit {
 
  quiz!: QuizFinalPayload;
 
 
  currentSectionIndex = 0;
 
  // show only first 3 initially
  visibleQuestionCount = 3;
  showAllQuestions = false;
 
  get currentSection() {
    return this.quiz?.sections?.[this.currentSectionIndex];
  }
 
  constructor(
    private quizState: QuizStateService,
    private router: Router
  ) {}
 
  ngOnInit(): void {
    this.quiz = this.quizState.getFinalPayload();
 
    if (!this.quiz?.sections?.length) {
      this.router.navigate(['/admin/create-quiz']);
      return;
    }    
  }
 
 
 
  onSectionChange(title: string): void {
  const index = this.quiz.sections.findIndex(
    section => section.title === title
  );
 
  if (index !== -1) {
    this.currentSectionIndex = index;
    this.showAllQuestions = false;
  }
}
 
  get sectionMarks(): number {
  if (!this.currentSection?.questions?.length) {
    return 0;
  }
 
  return this.currentSection.questions.reduce(
    (sum, q) => sum + (q.points || 0),
    0
  );
 }
  // questions to display in UI
  get displayedQuestions() {
  if (!this.currentSection?.questions) {
    return [];
  }
 
  return this.showAllQuestions
    ? this.currentSection.questions
    : this.currentSection.questions.slice(0, this.visibleQuestionCount);
 }
 // whether "Load remaining questions" should show
 get shouldShowLoadMore(): boolean {
  return (
    !!this.currentSection?.questions &&
    this.currentSection.questions.length > this.visibleQuestionCount &&
    !this.showAllQuestions
  );
}
   loadRemainingQuestions(): void {
    this.showAllQuestions = true;
  }
   // remaining questions count
  get remainingQuestionCount(): number {
  if (!this.currentSection?.questions) {
    return 0;
  }
 
  return this.currentSection.questions.length - this.visibleQuestionCount;
}
  navigateTo(path: string): void {
    this.router.navigateByUrl(path);
  }
}
 
 