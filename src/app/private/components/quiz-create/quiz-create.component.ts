import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { InputText } from 'primeng/inputtext';
import { Textarea } from 'primeng/textarea';
import { InputNumber } from 'primeng/inputnumber';
import { Select } from 'primeng/select';
import { DatePicker } from 'primeng/datepicker';
import { Button } from 'primeng/button';

import { QuizService } from '../../services/quiz.service';
import { QuizCreateRequest } from '../../models/quiz.model';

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


  constructor(private quizService: QuizService) {}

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

  saveDraft() {
    const payload = this.buildRequest();
    console.log('Saving Draft...', payload);

    this.quizService.saveDraft(payload);
  }

  goToSections() {
    console.log('➡ Navigate to Step 2 — Add Sections');

  }

}