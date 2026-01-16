import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { ExamConfiguration } from '../models/exam-configuration.model';

@Injectable({ providedIn: 'root' })
export class ExamConfigurationService {

  // Default config (can later be loaded from backend)
  private configState = new BehaviorSubject<ExamConfiguration>({
    shuffleQuestions: false,
    shuffleOptions: false,
    examDuration: 90
  });

  config$ = this.configState.asObservable();

  getConfig(): ExamConfiguration {
    return this.configState.value;
  }

  updateConfig(config: ExamConfiguration) {
    this.configState.next(config);
  }

  // reserved for future backend integration
  saveToBackend(config: ExamConfiguration) {
    console.log('Send to API later:', config);
  }
}