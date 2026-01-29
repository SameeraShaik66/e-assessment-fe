import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { QuizStateService, Section } from '../../../services/quiz-state.service';

// Extended interface for UI with editing state
interface SectionUI extends Section {
  isEditing?: boolean;
}

@Component({
  selector: 'app-sections-setup',
  standalone: true,
  imports: [
    CommonModule,
    InputTextModule,
    ButtonModule,
    CardModule,
    FormsModule
  ],
  templateUrl: './sections-setup.html',
  styleUrls: ['./sections-setup.scss'],
})
export class SectionsSetup implements OnInit {
  constructor(
    private router: Router,
    private quizStateService: QuizStateService
  ) {}

  sections: SectionUI[] = [];

  ngOnInit() {
    // Clean up old storage keys on first load
    this.quizStateService.clearOldStorage();
    
    // Load sections from unified state
    const payload = this.quizStateService.getFinalPayload();
    if (payload.sections && payload.sections.length > 0) {
      this.sections = payload.sections.map(section => ({
        ...section,
        isEditing: false
      }));
      console.log('📥 Loaded sections:', this.sections);
    }
  }

  addSection() {
    this.sections.push({
      title: '',
      shuffleQuestions: false,
      questions: [],
      noOfQuestions: null as any,
      marksPerQuestion: null as any,
      isEditing: true
    });
  }

  toggleEdit(section: SectionUI) {
    section.isEditing = !section.isEditing;
  }

  deleteSection(index: number) {
    this.sections.splice(index, 1);
    this.saveToState();
  }
  // sections-setup.component.ts (add these methods)


  navigateTo(path: string): void {
    if (path === '/admin/create-quiz') {
      this.router.navigate([path]);
    } else if (path === '/admin/add-question' && this.canNavigateToQuestions()) {
      const cleanSections = this.sections.map(({ isEditing, ...section }) => section);
      this.quizStateService.updateSections(cleanSections);
      this.router.navigate([path]);
    } else if (path === '/admin/exam-config' && this.canNavigateToConfig()) {
      this.router.navigate([path]);
    } else if (path === '/admin/publish' && this.canNavigateToPublish()) {
      this.router.navigate([path]);
    }
  }

  canNavigateToConfig(): boolean {
    return this.isValid();
  }

  canNavigateToPublish(): boolean {
    return this.isValid();
  }

  isActive(route: string): boolean {
    return this.router.url === route;
  }

  canNavigateToQuestions(): boolean {
    return this.isValid() && this.sections.length > 0;
  }
    
  goBack() {
    this.saveToState();
    this.router.navigate(['/admin/create-quiz']);
  }

  goAddQuestion() {
    if (!this.isValid()) {
      alert('Please fill all section details before adding questions');
      return;
    }
    this.saveToState();
    this.router.navigate(['/admin/add-question']);
  }
  
  saveToState() {
    // Remove isEditing before saving
    const sectionsToSave: Section[] = this.sections.map(({ isEditing, ...section }) => section);
    this.quizStateService.updateSections(sectionsToSave);
    console.log('✅ Sections saved');
  }

  saveDraft() {
    this.saveToState();
    alert('Draft saved successfully!');
  }
  
  isValid(): boolean {
    return this.sections.length > 0 &&
      this.sections.every(section =>
        section.title.trim().length > 0 &&
        section.noOfQuestions != null &&
        section.noOfQuestions > 0 &&
        section.marksPerQuestion != null &&
        section.marksPerQuestion > 0
      );
  }
}