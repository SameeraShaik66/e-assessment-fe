import { ChangeDetectionStrategy, Component, signal, effect } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { InputText } from 'primeng/inputtext';
import { Textarea } from 'primeng/textarea';
import { InputNumber } from 'primeng/inputnumber';
import { Select } from 'primeng/select';
import { DatePicker } from 'primeng/datepicker';
import { Button } from 'primeng/button';

import { QuizService } from '../../services/quiz.service';
import { QuizCreateRequest } from '../../models/quiz.model';

const STORAGE_KEY = 'create-exam';

@Component({
  selector: 'app-quiz-create',
  standalone: true,
  imports: [
    FormsModule,
    InputText,
    Textarea,
    InputNumber,
    Select,
    DatePicker,
    Button
  ],
  templateUrl: './quiz-create.component.html',
  styleUrl: './quiz-create.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class QuizCreateComponent {

  constructor(
    private quizService: QuizService,
    private router: Router
  ) {
    this.restoreFromLocalStorage();
    this.syncToLocalStorage();
  }


  currentRoute = signal(this.router.url);

  navigateTo(path: string): void {
    this.router.navigateByUrl(path);
  }

  isActive(path: string): boolean {
    return this.currentRoute().includes(path);
  }


  examTitle = signal<string>('');
  examDescription = signal<string>('');

  category = signal<string | null>(null);
  difficulty = signal<string>('intermediate');
  gradingMode = signal<string>('auto');

  duration = signal<number | null>(null);
  totalMarks = signal<number | null>(null);

  effectiveFrom = signal<Date | null>(null);
  expiresAt = signal<Date | null>(null);

  categories = [
    { label: 'Frontend Development', value: 'frontend' },
    { label: 'Backend Development', value: 'backend' },
    { label: 'Full Stack', value: 'fullstack' },
    { label: 'Data Engineering', value: 'data' }
  ];

  difficultyLevels = [
    { label: 'Beginner', value: 'beginner' },
    { label: 'Intermediate', value: 'intermediate' },
    { label: 'Advanced', value: 'advanced' }
  ];

  gradingModes = [
    { label: 'Automatic (MCQ / Code)', value: 'auto' },
    { label: 'Manual Evaluation', value: 'manual' }
  ];


  private saveToLocalStorage(data: QuizCreateRequest): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  private restoreFromLocalStorage(): void {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return;

    const data: Partial<QuizCreateRequest> = JSON.parse(stored);

    this.examTitle.set(data.title ?? '');
    this.examDescription.set(data.description ?? '');

    this.category.set(data.category ?? null);
    this.difficulty.set(data.difficulty ?? 'intermediate');
    this.gradingMode.set(data.gradingMode ?? 'auto');

    this.duration.set(data.duration ?? null);
    this.totalMarks.set(data.totalMarks ?? null);

    this.effectiveFrom.set(
      data.effectiveFrom ? new Date(data.effectiveFrom) : null
    );
    this.expiresAt.set(
      data.expiresAt ? new Date(data.expiresAt) : null
    );
  }


  private syncToLocalStorage(): void {
    effect(() => {
      const payload = this.buildRequest();
      this.saveToLocalStorage(payload);
    });
  }


  private buildRequest(): QuizCreateRequest {
    return {
      title: this.examTitle(),
      description: this.examDescription(),
      category: this.category(),
      difficulty: this.difficulty(),
      gradingMode: this.gradingMode(),
      duration: this.duration(),
      totalMarks: this.totalMarks(),
      effectiveFrom: this.effectiveFrom(),
      expiresAt: this.expiresAt(),
      status: 'Draft'
    };
  }


  saveDraft(): void {
    const payload = this.buildRequest();
    this.saveToLocalStorage(payload);
    this.quizService.saveDraft(payload);
  }

  goToSections(): void {
    this.router.navigate(['/private/add-sections']);
  }
}