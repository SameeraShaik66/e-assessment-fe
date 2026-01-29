import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  signal,
  effect
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';

import { InputText } from 'primeng/inputtext';
import { Textarea } from 'primeng/textarea';
import { Select } from 'primeng/select';
import { DatePicker } from 'primeng/datepicker';
import { Button } from 'primeng/button';

import { QuizStateService } from '../../services/quiz-state.service';
import { QuizService } from '@private/services/quiz.service';
import { QuizEditResponse } from '@private/models/quiz-edit.model';

@Component({
  selector: 'app-quiz-create',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    InputText,
    Textarea,
    Select,
    DatePicker,
    Button
  ],
  templateUrl: './quiz-create.component.html',
  styleUrl: './quiz-create.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class QuizCreateComponent implements OnInit {

  /* =======================
     FORM STATE
     ======================= */
  quizId?: number;
  isEditMode = false;
  examTitle = signal('');
  examDescription = signal('');

  category = signal<string | null>(null);
  customCategory = signal('');

  difficulty = signal('MEDIUM');
  gradingMode = signal('AUTO');

  /** ✅ UI FIELD (MINUTES) */
  durationMinutes = signal<number | null>(null);

  totalMarks = signal<number | null>(null);

  effectiveFrom = signal<Date | null>(null);
  expiresAt = signal<Date | null>(null);

  /* =======================
     DROPDOWNS
     ======================= */

  categories = [
    { label: 'Frontend', value: 'FRONTEND' },
    { label: 'Backend', value: 'BACKEND' },
    { label: 'Full Stack', value: 'FULLSTACK' },
    { label: 'Technical', value: 'TECHNICAL' },
    { label: 'Aptitude', value: 'APTITUDE' },
    { label: 'Verbal', value: 'VERBAL' },
    { label: 'Other', value: 'OTHER' }
  ];

  difficultyLevels = [
    { label: 'Beginner', value: 'BEGINNER' },
    { label: 'Intermediate', value: 'MEDIUM' },
    { label: 'Advanced', value: 'ADVANCED' }
  ];

  gradingModes = [
    { label: 'Automatic', value: 'AUTO' },
    { label: 'Manual', value: 'MANUAL' }
  ];

  constructor(
    private quizStateService: QuizStateService,
    private router: Router,
    private route: ActivatedRoute,
    private quizService: QuizService
  ) {
    /* =======================
       AUTO SAVE STEP 1
       ======================= */
    effect(() => {
      if (!this.isFormCompleted()) return;
      if (this.isEditMode && !this.quizId) return;

      this.quizStateService.updateStep1({
        title: this.examTitle(),
        description: this.examDescription(),
        category:
          this.category() === 'OTHER'
            ? this.customCategory()
            : this.category()!,
        difficulty: this.difficulty(),
        gradingMode: this.gradingMode(),
        totalMarks: this.totalMarks() || 0,

        /** 🔥 CONVERT MINUTES → SECONDS */
        timeLimitSeconds: this.durationMinutes()! * 60,

        effectiveFrom: this.effectiveFrom()!,
        expiresAt: this.expiresAt()!
      });
    });
  }

  /* =======================
     RESTORE FROM STATE
     ======================= */

  ngOnInit(): void {
    const state = this.quizStateService.getFinalPayload();
    const id = this.route.snapshot.paramMap.get('id');

    if (id) {
      this.quizId = +id;
      this.isEditMode = true;
      this.loadQuizForEdit(this.quizId);
      return;
    }
    if (!state || !state.timeLimitSeconds) return;

    this.restoreFromState(state);
  }

  restoreFromState(state: any): void {
    this.examTitle.set(state.title);
    this.examDescription.set(state.description);
    this.category.set(state.category);
    this.difficulty.set(state.difficulty);
    this.gradingMode.set(state.gradingMode);
    this.durationMinutes.set(state.timeLimitSeconds / 60);
    this.effectiveFrom.set(new Date(state.effectiveFrom));
    this.expiresAt.set(new Date(state.expiresAt));
  }


  /* =======================
     VALIDATION
     ======================= */

  isFormCompleted(): boolean {
    return !!(
      this.examTitle().trim() &&
      this.category() &&
      (this.category() !== 'OTHER' || this.customCategory().trim()) &&
      this.durationMinutes() &&
      this.durationMinutes()! > 0 &&
      this.effectiveFrom() &&
      this.expiresAt()
    );
  }

  /* =======================
     NAVIGATION
     ======================= */

  isActive(path: string): boolean {
    return this.router.url.startsWith(path);
  }

  navigateTo(path: string): void {
    if (this.isFormCompleted()) {
      this.router.navigateByUrl(path);
    }
  }

  goToSections(): void {
    if (!this.isFormCompleted()) return;
    this.router.navigate(['/admin/sections-setup']);
  }

  /* =======================
     CLEAR
     ======================= */

  clearAll(): void {
    this.quizStateService.clear();
    this.examTitle.set('');
    this.examDescription.set('');
    this.category.set(null);
    this.customCategory.set('');
    this.durationMinutes.set(null);
    this.totalMarks.set(null);
    this.effectiveFrom.set(null);
    this.expiresAt.set(null);
  }

  loadQuizForEdit(id: number): void {
    this.quizService.getQuizById(id).subscribe({
      next: (quiz: QuizEditResponse) => {

        const effectiveFromDate = new Date(quiz.effectiveFrom);
        const expiresAtDate = new Date(quiz.expiresAt);

        this.examTitle.set(quiz.title);
        this.examDescription.set(quiz.description);

        if (this.categories.some(c => c.value === quiz.category)) {
          this.category.set(quiz.category);
        } else {
          this.category.set('OTHER');
          this.customCategory.set(quiz.category);
        }

        this.difficulty.set(quiz.difficulty);
        this.gradingMode.set(quiz.gradingMode);

        // seconds → minutes
        this.durationMinutes.set(quiz.timeLimitSeconds / 60);

        this.effectiveFrom.set(effectiveFromDate);
        this.expiresAt.set(expiresAtDate);

        // ✅ FIX: pass correct Date types
        this.quizStateService.updateStep1({
          title: quiz.title,
          description: quiz.description,
          category: quiz.category,
          difficulty: quiz.difficulty,
          gradingMode: quiz.gradingMode,
          timeLimitSeconds: quiz.timeLimitSeconds,
          effectiveFrom: effectiveFromDate,
          expiresAt: expiresAtDate,
          totalMarks: quiz.totalMarks
        });
      }
    });
  }
}
