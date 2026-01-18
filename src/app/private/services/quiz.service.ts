import { Injectable } from '@angular/core';
import { QuizCreateRequest } from '../models/quiz.model';

@Injectable({
  providedIn: 'root'
})
export class QuizService {

  saveDraft(payload: QuizCreateRequest) {
    console.log('Mock Save Draft API', payload);
  }

  publishQuiz(payload: QuizCreateRequest) {
    console.log('Mock Publish API', payload);
  }

}