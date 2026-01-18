import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { RadioButtonModule } from 'primeng/radiobutton';

interface Question {
  text: string;
  options: string[];
  correctAnswer: string;
  type: 'MCQ';
}
@Component({
  selector: 'app-add-question',
  imports: [ CommonModule, FormsModule, ButtonModule, CardModule, InputTextModule, SelectModule,RadioButtonModule],
  templateUrl: './add-question.html',
  styleUrls: ['./add-question.scss']
})
export class AddQuestion {
  constructor(private router: Router) {}

  sections = [
  { label: 'Section 1: Basics', value: 'Section 1: Basics', questions: [] as Question[]},
  { label: 'Section 2: Technical Aptitude', value: 'Section 2: Technical Aptitude', questions: [] as Question[] },
  { label: 'Section 3: Logical Reasoning', value: 'Section 3: Logical Reasoning',  questions: [] as Question[] }
];

  selectedSection = this.sections[0]; 
     
  // New question form
  questionText = '';
  options = ['', '', '', ''];
  
  //
  optionError = '';
  //correctIndex = 0;
  correctIndex: number | null = null;

  
  trackByIndex(index: number): number {
    return index;
  }

  saveQuestion() {

    // reset message
      this.optionError = '';

    // validate question text & options
    if (!this.questionText || this.options.some(o => !o)) {
      return;
    }

    // validate correct option selected
     if (this.correctIndex === null) {
       this.optionError = 'Please select an option before saving the question';
       return;
     }
   this.selectedSection.questions.push({
      text: this.questionText,
      options: [...this.options],
      correctAnswer: this.options[this.correctIndex],
      type: 'MCQ'
    });

    this.clearForm();
  }

  clearForm() {
    this.questionText = '';
    this.options = ['', '', '', ''];
    this.correctIndex = null;
    this.optionError = '';
  }
    // Navigate to SectionsSetup component
  goToSectionsSetup() {
    this.router.navigate(['/admin/sections-setup']);  
  }

  // Navigate to ExamConfiguration component
  goToExamConfiguration() {
    this.router.navigate(['/']);  
  }
}