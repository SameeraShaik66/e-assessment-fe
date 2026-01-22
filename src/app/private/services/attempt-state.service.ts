import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { AttemptContext } from '../models/attempt-context.model';
 
@Injectable({ providedIn: 'root' })
export class AttemptStateService {
  private readonly STORAGE_KEY = 'active_exam_attempt';


  private attemptSubject = new BehaviorSubject<AttemptContext | null>(null);
 
  constructor() {
    this.loadFromStorage();
  }
 
  /** Restore saved attempt from LocalStorage */
  restoreAttempt() {
    this.loadFromStorage();
  }
 
  /** Initialize full attempt context from backend */
  setAttempt(attempt: AttemptContext) {
    this.attemptSubject.next(attempt);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(attempt));
  }
 
  /** Update partial attempt safely (answers, timer, index, etc.) */
  updateAttempt(patch: Partial<AttemptContext>) {
    const current = this.attemptSubject.value;
    if (!current) return;
 
    const updated: AttemptContext = {
      ...current,
      ...patch,
      lastSavedAt: Date.now()
    };
 
    this.attemptSubject.next(updated);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updated));
  }
 
  /** Observable for components */
  getAttempt$() {
    return this.attemptSubject.asObservable();
  }
 
  /** Sync getter for guards / init */
  getCurrentAttempt(): AttemptContext | null {
    return this.attemptSubject.value;
  }
 
  /** Clear on submit / logout */
  clear() {
    localStorage.removeItem(this.STORAGE_KEY);
    this.attemptSubject.next(null);
  }
 
  /** Helper if backend only gives attemptId initially */
  initAttempt(attemptId: number, quizId: number, durationSeconds: number) {
    const attempt: AttemptContext = {
      attemptId,
      quizId,
      currentQuestionIndex: 0,
      answers: {},
      markedForReview: [],
      remainingTimeSeconds: durationSeconds,
      status: 'IN_PROGRESS',
      startedAt: Date.now(),
      lastSavedAt: Date.now(),
      activeSectionId: 1 // default to first section
      ,
      examDurationSeconds: 0
    };
    this.setAttempt(attempt);
  }
 
  /** Restore from LocalStorage */
  private loadFromStorage() {
    const data = localStorage.getItem(this.STORAGE_KEY);
    if (data) {
      const stored: AttemptContext = JSON.parse(data);

      const now = Date.now();
      const elapsedSeconds = Math.floor(
        (now - stored.lastSavedAt) / 1000
      );

      const remaining = stored.remainingTimeSeconds - elapsedSeconds;

      if (remaining <= 0) {
        // Time expired
        this.clear();
        return;
      }

      const restored: AttemptContext = {
        ...stored,
        remainingTimeSeconds: remaining,
        lastSavedAt: now
      };

      this.attemptSubject.next(restored);
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(restored));
    }

  }
}
 