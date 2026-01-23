import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SubmitResponse } from '@private/models/submit-response.model';
import { ValidationResponse } from '@private/models/validation-response.model';

@Injectable({
  providedIn: 'root'
})
export class QuestionSubmissionService {
 
  private readonly baseUrl =
    'https://e-assessment-be.wonderfulrock-27e44155.eastus2.azurecontainerapps.io/api/v1/';

 constructor(private http: HttpClient) {}

  // 1️⃣ Save / Update answer
  saveOrUpdate(payload: {

  attemptId: number;

  questionId: number;

  answer: number | string | string[] | null;

  // underReview: boolean;

}) {

  return this.http.post(

    `${this.baseUrl}/quiz/submission`,

    payload

  ); 

}
 


  // 2️⃣ Mark / Unmark for review
  markForReview(
    attemptId: number,
    questionId: number,
    isMarked: boolean
  ) {
    return this.http.patch(
      `${this.baseUrl}/quiz/attempts/${attemptId}/questions/${questionId}/review`,
      null,
      { params: { isMarked } }
    );
  }

  // 3️⃣ Clear answer
  clearResponse(attemptId: number, questionId: number) {
    return this.http.delete(
      `${this.baseUrl}/quiz/attempts/${attemptId}/questions/${questionId}`
    );
  }
 // ✅ RETURN Observable
  validateAttempt(
    quizId: number,
    attemptId: number
  ): Observable<ValidationResponse> {
    return this.http.post<ValidationResponse>(
      `${this.baseUrl}/quiz/${quizId}/attempts/${attemptId}/validate`
   , {}
   );
  }

  // ✅ RETURN Observable
  submitAttempt(
    quizId: number,
    attemptId: number
  ): Observable<SubmitResponse> {
    return this.http.post<SubmitResponse>(
      `${this.baseUrl}/quiz/${quizId}/attempts/${attemptId}/submit`,
      { attemptId }
    );
  }
}