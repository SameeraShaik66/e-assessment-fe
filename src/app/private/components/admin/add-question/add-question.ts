import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { RadioButtonModule } from 'primeng/radiobutton';
import { CheckboxModule } from 'primeng/checkbox';

import {
  QuizStateService,
  Section,
  Question
} from '../../../services/quiz-state.service';

@Component({
  selector: 'app-add-question',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    CardModule,
    InputTextModule,
    SelectModule,
    RadioButtonModule,
    CheckboxModule
  ],
  templateUrl: './add-question.html',
  styleUrls: ['./add-question.scss']
})
export class AddQuestion implements OnInit {

  sections: Section[] = [];
  selectedSection!: Section;
  selectedSectionIndex: number = 0;

  // Question Type
  questionType: string = 'MCQ_SINGLE';
  questionTypes = [
    { label: 'Multiple Choice (Single Answer)', value: 'MCQ_SINGLE' },
    { label: 'Multiple Choice (Multiple Answers)', value: 'MCQ_MULTI' },
    { label: 'True/False', value: 'TRUE_FALSE' },
    { label: 'Short Text Answer', value: 'SHORT_TEXT' },
    { label: 'Long Text Answer', value: 'LONG_TEXT' },
    { label: 'Numeric Answer', value: 'NUMERIC' }  // Added NUMERIC type
  ];

  questionText = '';
  options: string[] = ['', '', '', ''];
  correctIndex: number | null = null; // For single answer
  correctIndices: boolean[] = [false, false, false, false]; // Changed to boolean array
  textAnswer: string = ''; // For text-based questions
  numericAnswer: string = ''; // For numeric questions
  optionError = '';
  successMessage = '';

  constructor(
    private router: Router,
    private quizStateService: QuizStateService
  ) {}

  ngOnInit(): void {
    const payload = this.quizStateService.getFinalPayload();

    if (!payload.sections || payload.sections.length === 0) {
      console.warn('❌ No sections found');
      alert('Please create sections first');
      this.router.navigate(['/admin/sections-setup']);
      return;
    }

    this.sections = payload.sections;
    this.selectedSection = this.sections[0];
    this.selectedSectionIndex = 0;

    console.log('📋 Sections loaded:', this.sections);
  }

  onSectionChange(): void {
    this.selectedSectionIndex = this.sections.findIndex(
      s => s.title === this.selectedSection.title
    );
    console.log('🔄 Section changed to:', this.selectedSection.title);
  }

  onQuestionTypeChange(): void {
    // Reset form when question type changes
    this.clearForm();
    
    // Set default options based on type
    if (this.questionType === 'TRUE_FALSE') {
      this.options = ['True', 'False'];
      this.correctIndices = [false, false];
    } else if (this.questionType === 'MCQ_SINGLE' || this.questionType === 'MCQ_MULTI') {
      this.options = ['', '', '', ''];
      this.correctIndices = [false, false, false, false];
    } else {
      this.options = [];
      this.correctIndices = [];
    }

    console.log('Question type changed to:', this.questionType);
  }

  isMultipleChoice(): boolean {
    return this.questionType === 'MCQ_SINGLE' || 
           this.questionType === 'MCQ_MULTI' || 
           this.questionType === 'TRUE_FALSE';
  }

  isTextAnswer(): boolean {
    return this.questionType === 'SHORT_TEXT' || 
           this.questionType === 'LONG_TEXT';
  }

  isNumericAnswer(): boolean {
    return this.questionType === 'NUMERIC';
  }

  toggleMultipleCorrect(index: number): void {
    // Toggle the boolean value at the index
    this.correctIndices[index] = !this.correctIndices[index];
  }

  trackByIndex(index: number): number {
    return index;
  }

  onOptionChange(index: number, value: string): void {
    this.options[index] = value;
  }

  saveQuestion(): void {
    this.optionError = '';
    this.successMessage = '';

    if (!this.questionText.trim()) {
      this.optionError = 'Question text is required';
      return;
    }

    // Validation based on question type
    if (this.isMultipleChoice()) {
      if (this.options.some(o => !o.trim())) {
        this.optionError = 'All options are required';
        return;
      }

      if (this.questionType === 'MCQ_SINGLE' || this.questionType === 'TRUE_FALSE') {
        if (this.correctIndex === null) {
          this.optionError = 'Please select the correct option';
          return;
        }
      } else if (this.questionType === 'MCQ_MULTI') {
        const selectedCount = this.correctIndices.filter(Boolean).length;
        if (selectedCount < 2) {
          this.optionError = 'Please select at least 2 correct options for multiple choice';
          return;
        }
      }
    } else if (this.isTextAnswer()) {
      if (!this.textAnswer.trim()) {
        this.optionError = 'Please provide the expected answer';
        return;
      }
    } else if (this.isNumericAnswer()) {
      if (!this.numericAnswer.trim()) {
        this.optionError = 'Please provide the numeric answer';
        return;
      }
      // Validate that it's a valid number
      if (isNaN(Number(this.numericAnswer))) {
        this.optionError = 'Please enter a valid number';
        return;
      }
    }

    // Check if section already has max questions
    const maxQuestions = this.selectedSection.noOfQuestions || 0;
    const currentCount = this.selectedSection.questions.length;
    
    if (currentCount >= maxQuestions) {
      this.optionError = `This section can only have ${maxQuestions} questions`;
      return;
    }

    // Build question object based on type
    let question: Question;

    if (this.isMultipleChoice()) {
      // For MCQ questions
      question = {
        type: this.questionType,
        text: this.questionText,
        points: this.selectedSection.marksPerQuestion || 2,
        required: true,
        shuffleOptions: false,
        options: this.options.map((opt, i) => ({
          text: opt,
          isCorrect: this.questionType === 'MCQ_MULTI' 
            ? this.correctIndices[i]
            : i === this.correctIndex
        }))
      };
    } else if (this.isTextAnswer()) {
      // For text-based questions
      question = {
        type: this.questionType,
        text: this.questionText,
        points: this.selectedSection.marksPerQuestion || 2,
        required: true,
        shuffleOptions: false,
        options: [{
          text: this.textAnswer,
          isCorrect: true
        }]
      };
    } else {
      // For numeric questions
      question = {
        type: this.questionType,
        text: this.questionText,
        points: this.selectedSection.marksPerQuestion || 2,
        required: true,
        shuffleOptions: false,
        options: [{
          text: this.numericAnswer,
          isCorrect: true
        }]
      };
    }

    // Add question to the selected section
    this.quizStateService.addQuestion(this.selectedSectionIndex, question);
    
    // Refresh sections
    const updatedPayload = this.quizStateService.getFinalPayload();
    this.sections = updatedPayload.sections;
    this.selectedSection = this.sections[this.selectedSectionIndex];

    const newCount = currentCount + 1;
    
    // Show success message instead of alert
    this.successMessage = `✓ Question added successfully to "${this.selectedSection.title}" (${newCount}/${maxQuestions} questions)`;
    
    // Auto-hide success message after 5 seconds
    setTimeout(() => {
      this.successMessage = '';
    }, 5000);
    
    this.clearForm();

    console.log('💾 Question saved:', question);
  }

  clearForm(): void {
    this.questionText = '';
    this.correctIndex = null;
    this.textAnswer = '';
    this.numericAnswer = '';
    this.optionError = '';
    
    // Reset options based on current type - create new array instances
    if (this.questionType === 'TRUE_FALSE') {
      this.options = ['True', 'False'];
      this.correctIndices = [false, false];
    } else if (this.questionType === 'MCQ_SINGLE' || this.questionType === 'MCQ_MULTI') {
      this.options = ['', '', '', ''];
      this.correctIndices = [false, false, false, false];
    } else {
      this.options = [];
      this.correctIndices = [];
    }
  }

  goToSectionsSetup(): void {
    this.router.navigate(['/admin/sections-setup']);
  }

  goToExamConfiguration(): void {
    if (!this.quizStateService.isStep3Complete()) {
      const incomplete = this.sections.filter(s => 
        s.questions.length < (s.noOfQuestions || 0)
      ).map(s => `${s.title}: ${s.questions.length}/${s.noOfQuestions}`);
      
      alert(`Please complete all sections:\n${incomplete.join('\n')}`);
      return;
    }
    this.router.navigate(['/admin/exam-configuration']);
  }

  navigateTo(path: string): void {
    this.router.navigateByUrl(path);
  }

  getSectionProgress(): string {
    if (!this.selectedSection) return '0/0';
    const current = this.selectedSection.questions.length;
    const total = this.selectedSection.noOfQuestions || 0;
    return `${current}/${total}`;
  }
}