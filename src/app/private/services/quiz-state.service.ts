import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

/* =======================
   BACKEND-ALIGNED MODELS
   ======================= */

export interface QuestionOption {
  text: string;
  isCorrect: boolean;
}

export interface Question {
  shuffleOptions: boolean;
  type: string;
  text: string;
  points: number;
  required: boolean;
  options: QuestionOption[];
}

export interface Section {
  title: string;
  shuffleQuestions: boolean;
  questions: Question[];
  // UI-specific fields (won't be sent to backend, just stored locally)
  noOfQuestions?: number;
  marksPerQuestion?: number;
}

export interface QuizFinalPayload {
  title: string;
  description: string;
  category: string;
  difficulty: string;
  timeLimitSeconds: number;
  totalMarks: number;
  gradingMode: string;
  effectiveFrom: string; // ISO
  expiresAt: string;     // ISO
  sections: Section[];
}

/* =======================
   CONSTANT - SINGLE KEY
   ======================= */

const STORAGE_KEY = 'quiz_creation_state'; 
/* =======================
   SERVICE
   ======================= */

@Injectable({ providedIn: 'root' })
export class QuizStateService {

  private quizState$ = new BehaviorSubject<QuizFinalPayload>({
    title: '',
    description: '',
    category: '',
    difficulty: '',
    timeLimitSeconds: 0,
    gradingMode: 'AUTO',
    totalMarks: 0,
    effectiveFrom: '',
    expiresAt: '',
    sections: []
  });

  constructor() {
    this.clearOldStorage(); // Clean up old keys immediately
    this.restoreFromLocalStorage();
  }

  /* =======================
     STEP 1 – BASIC INFO
     ======================= */

  updateStep1(data: {
    title: string;
    description: string;
    category: string;
    difficulty: string;
    gradingMode: string;
    totalMarks: number; 
    timeLimitSeconds: number;
    effectiveFrom: Date;
    expiresAt: Date;
  }): void {

    const safeToIso = (value: Date | string): string => {
    if (value instanceof Date && !isNaN(value.getTime())) {
      return value.toISOString();
    }
    if (typeof value === 'string' && value) {
      return value;
    }
    throw new Error('Invalid date value passed to updateStep1');
  };

    this.quizState$.next({
      ...this.quizState$.value,
      title: data.title,
      description: data.description,
      category: data.category,
      difficulty: data.difficulty,
      gradingMode: data.gradingMode,
      timeLimitSeconds: data.timeLimitSeconds,
      effectiveFrom: safeToIso(data.effectiveFrom),
      expiresAt: safeToIso(data.expiresAt),
      totalMarks: data.totalMarks
    });

    this.persist();
  }

  /* =======================
     STEP 2 – SECTIONS
     ======================= */

  updateSections(sections: Section[]): void {
    this.quizState$.next({
      ...this.quizState$.value,
      sections
    });

    this.persist();
  }

  addSection(section: Section): void {
    const sections = [...(this.quizState$.value.sections || [])];
    sections.push(section);
    this.updateSections(sections);
  }

  /* =======================
     STEP 3 – QUESTIONS
     ======================= */

  addQuestion(sectionIndex: number, question: Question): void {
    const sections = [...(this.quizState$.value.sections || [])];

    if (!sections[sectionIndex]) return;

    sections[sectionIndex].questions.push(question);
    this.updateSections(sections);
  }

  updateQuestion(sectionIndex: number, questionIndex: number, question: Question): void {
    const sections = [...(this.quizState$.value.sections || [])];

    if (!sections[sectionIndex] || !sections[sectionIndex].questions[questionIndex]) return;

    sections[sectionIndex].questions[questionIndex] = question;
    this.updateSections(sections);
  }

  deleteQuestion(sectionIndex: number, questionIndex: number): void {
    const sections = [...(this.quizState$.value.sections || [])];

    if (!sections[sectionIndex]) return;

    sections[sectionIndex].questions.splice(questionIndex, 1);
    this.updateSections(sections);
  }

  /* =======================
     FINAL PAYLOAD
     ======================= */

  getFinalPayload(): QuizFinalPayload {
    return this.quizState$.value;
  }

  // Get backend-ready payload (without UI-specific fields)
  getBackendPayload(): any {
    const payload = this.quizState$.value;

    return {
      title: payload.title,
      description: payload.description,
      category: payload.category,
      difficulty: payload.difficulty,
      timeLimitSeconds: payload.timeLimitSeconds,
      gradingMode: payload.gradingMode,
      effectiveFrom: payload.effectiveFrom,
      expiresAt: payload.expiresAt,
      sections: payload.sections.map(section => ({
        title: section.title,
        shuffleQuestions: section.shuffleQuestions,
        questions: section.questions
        // noOfQuestions and marksPerQuestion are excluded
      }))
    };
  }

  /* =======================
     VALIDATION
     ======================= */

  isStep1Complete(): boolean {
    const s = this.quizState$.value;

    return !!(
      s.title &&
      s.category &&
      s.difficulty &&
      s.gradingMode &&
      s.timeLimitSeconds &&
      s.timeLimitSeconds > 0 &&
      s.effectiveFrom &&
      s.expiresAt
    );
  }

  isStep2Complete(): boolean {
    const sections = this.quizState$.value.sections;

    return !!(
      sections &&
      sections.length > 0 &&
      sections.every(
        section =>
          section.title &&
          section.noOfQuestions != null &&
          section.noOfQuestions > 0 &&
          section.marksPerQuestion != null &&
          section.marksPerQuestion > 0
      )
    );
  }

  isStep3Complete(): boolean {
    const sections = this.quizState$.value.sections;

    return !!(
      sections &&
      sections.length > 0 &&
      sections.every(
        section =>
          section.questions &&
          section.questions.length > 0 &&
          section.questions.length === section.noOfQuestions
      )
    );
  }

  /* =======================
     STORAGE
     ======================= */

  private persist(): void {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(this.quizState$.value)
    );
    console.log(' Saved to localStorage:', STORAGE_KEY);
  }

  private restoreFromLocalStorage(): void {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        this.quizState$.next(JSON.parse(stored));
        console.log(' Restored from localStorage:', this.quizState$.value);
      } catch (error) {
        console.error(' Failed to restore from localStorage:', error);
        this.clear();
      }
    }
  }

  /* =======================
     CLEAR
     ======================= */

  clear(): void {
    this.quizState$.next({
      title: '',
      description: '',
      category: '',
      difficulty: '',
      timeLimitSeconds: 0,
      gradingMode: 'AUTO',
      totalMarks: 0,
      effectiveFrom: '',
      expiresAt: '',
      sections: []
    });
    localStorage.removeItem(STORAGE_KEY);
    this.clearOldStorage();
    console.log(' Cleared quiz state');
  }

  // Clear ALL old/unused storage keys
  clearOldStorage(): void {
    const oldKeys = [
      'create-exam',
      'exam_sections',
      'quiz-create-data',
      'quiz-create-step1-data',
      'quiz_final_payload',
      'sections-draft'
    ];

    oldKeys.forEach(key => {
      if (localStorage.getItem(key)) {
        localStorage.removeItem(key);
        console.log(` Removed old key: ${key}`);
      }
    });
  }
}