// src/app/private/services/exam.service.ts
import { Injectable, signal } from '@angular/core';
import type { Exam } from '../models/exam.model';

@Injectable({
  providedIn: 'root'
})
export class ExamService {
  // mock initial data
  private readonly _exams = signal<Exam[]>([
    { id: '1', name: 'Backend Engineering Quiz', dateAttempted: '2023-12-18', score: 85, status: 'Passed' },
    { id: '2', name: 'Java Programming Fundamentals', dateAttempted: '2023-12-15', score: 92, status: 'Passed' },
    { id: '3', name: 'Advanced SQL Challenge', dateAttempted: '2023-12-12', score: 65, status: 'Failed' },
    { id: '4', name: 'Product Management Case Study', dateAttempted: '2023-12-10', score: null, status: 'In Review' },
    { id: '5', name: 'Python Logic Assessment', dateAttempted: '2023-12-08', score: 78, status: 'Passed' },
    { id: '6', name: 'JavaScript Fundamentals', dateAttempted: '2023-12-05', score: 55, status: 'Failed' },
    // extra to illustrate pagination
    { id: '7', name: 'Data Structures Quiz', dateAttempted: '2023-11-28', score: 81, status: 'Passed' },
    { id: '8', name: 'React Basics', dateAttempted: '2023-11-20', score: 73, status: 'Passed' },
    { id: '9', name: 'CSS Advanced', dateAttempted: '2023-11-18', score: 68, status: 'Failed' },
    { id: '10', name: 'DevOps Intro', dateAttempted: '2023-11-15', score: null, status: 'In Review' },
    { id: '11', name: 'Algorithms', dateAttempted: '2023-11-12', score: 87, status: 'Passed' },
    { id: '12', name: 'System Design Basics', dateAttempted: '2023-11-05', score: 62, status: 'Failed' },
  ]);

  // consumer can read the signal by calling getExamsSignal()
  getExamsSignal() {
    return this._exams;
  }

  // Example: update or fetch fresh data (mocked)
  refreshExams() {
    // In real app: call HTTP then update the signal
    // this._exams.set(freshData);
  }

  // get exam by id
  findById(id: string) {
    return this._exams().find(e => e.id === id) ?? null;
  }
}