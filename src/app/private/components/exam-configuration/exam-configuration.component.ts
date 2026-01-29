import { ChangeDetectionStrategy, Component, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { QuizStateService, Section, Question } from '../../services/quiz-state.service';

interface ExamConfig {
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
  examDuration: number;
}

@Component({
  selector: 'app-exam-configuration',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './exam-configuration.component.html',
  styleUrl: './exam-configuration.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ExamConfigurationComponent implements OnInit {

  constructor(
    private router: Router,
    private quizStateService: QuizStateService
  ) {}

  // UI state (default values)
  config = signal<ExamConfig>({
    shuffleQuestions: false,
    shuffleOptions: false,
    examDuration: 90
  });

  ngOnInit(): void {
    this.loadExistingConfig();
  }

  /**
   * Load existing configuration from QuizStateService
   */
  private loadExistingConfig(): void {
    const payload = this.quizStateService.getFinalPayload();
    
    // Check if any section has shuffleQuestions enabled
    const hasShuffleQuestions = payload.sections.some((s: Section) => s.shuffleQuestions);
    
    // Check if any question has shuffleOptions enabled
    const hasShuffleOptions = payload.sections.some((s: Section) => 
      s.questions.some((q: Question) => q.shuffleOptions)
    );
    
    // Get exam duration from timeLimitSeconds (convert seconds to minutes)
    const examDuration = payload.timeLimitSeconds > 0 
      ? Math.round(payload.timeLimitSeconds / 60) 
      : 90;

    this.config.set({
      shuffleQuestions: hasShuffleQuestions,
      shuffleOptions: hasShuffleOptions,
      examDuration: examDuration
    });
  }

  navigateTo(path: string): void {
    this.router.navigateByUrl(path);
  }

  /**
   * Persist shuffle questions setting to all sections
   */
  onShuffleQuestionsChange(): void {
    const payload = this.quizStateService.getFinalPayload();
    const updatedSections = payload.sections.map((section: Section) => ({
      ...section,
      shuffleQuestions: this.config().shuffleQuestions
    }));
    
    this.quizStateService.updateSections(updatedSections);
    console.log('✅ Shuffle Questions updated:', this.config().shuffleQuestions);
  }

  /**
   * Persist shuffle options setting to all questions in all sections
   */
  onShuffleOptionsChange(): void {
    const payload = this.quizStateService.getFinalPayload();
    const updatedSections = payload.sections.map((section: Section) => ({
      ...section,
      questions: section.questions.map((question: Question) => ({
        ...question,
        shuffleOptions: this.config().shuffleOptions
      }))
    }));
    
    this.quizStateService.updateSections(updatedSections);
    console.log('✅ Shuffle Options updated:', this.config().shuffleOptions);
  }

  /**
   * Persist exam duration to the quiz state
   */
  onExamDurationChange(): void {
    const payload = this.quizStateService.getFinalPayload();
    
    // Update the entire state with new timeLimitSeconds
    this.quizStateService.updateStep1({
      title: payload.title,
      description: payload.description,
      category: payload.category,
      difficulty: payload.difficulty,
      gradingMode: payload.gradingMode,
      totalMarks: payload.totalMarks,
      timeLimitSeconds: this.config().examDuration * 60, // Convert minutes to seconds
      effectiveFrom: new Date(payload.effectiveFrom),
      expiresAt: new Date(payload.expiresAt)
    });
    
    console.log('✅ Exam Duration updated:', this.config().examDuration, 'minutes');
  }
}