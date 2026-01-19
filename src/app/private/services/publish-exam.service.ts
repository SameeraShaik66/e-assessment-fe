import { Injectable } from '@angular/core';
import { PublishExam } from '../models/publish-exam.model';

@Injectable({ providedIn: 'root' })
export class PublishExamService {

  getSummary(): PublishExam {
    return {
      title: 'Frontend Developer Assessment',
      role: 'Frontend Developer',
      totalQuestions: 25,
      totalMarks: 100,
      duration: 90,
      startTime: 'Oct 26, 2024, 10:00 AM',
      endTime: 'Oct 26, 2024, 11:30 AM'
    };
  }

  saveDraft(data: PublishExam) {
    console.log('Save draft (API later)', data);
  }

  publish(data: PublishExam) {
    console.log('Publish exam (API later)', data);
  }
}