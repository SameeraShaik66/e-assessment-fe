import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AttemptAssessmentService {
    constructor(private http: HttpClient) {}

 private BASE_URL =
  'https://e-assessment-be.wonderfulrock-27e44155.eastus2.azurecontainerapps.io/api/v1';



}