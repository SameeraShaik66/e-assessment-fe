import { Component, OnInit} from '@angular/core';
import { CommonModule } from '@angular/common';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

interface Section {
  sectionName: string;
  noOfQuestions: number | null;
  marksPerQuestion: number | null;
  isEditing: boolean;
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
export class SectionsSetup implements OnInit{
  constructor(private router: Router) {}

  sections: Section[] = [
    {
      sectionName: 'Quantitative Aptitude',
      noOfQuestions: 25,
      marksPerQuestion: 2,
      isEditing: false
    },
    {
      sectionName: 'Coding',
      noOfQuestions: 2,
      marksPerQuestion: 50,
      isEditing: false
    }
  ];

  addSection() {
    this.sections.push({
      sectionName: '',
      noOfQuestions: null,
      marksPerQuestion: null,
      isEditing: true
    });
  }

  toggleEdit(section: Section) {
    section.isEditing = !section.isEditing;
  }

  deleteSection(index: number) {
    this.sections.splice(index, 1);
  }
  goBack() {
  this.router.navigate(['/']);
  }

  goAddQuestion() {
    this.router.navigate(['/admin/add-question']);
  }
  saveDraft() {
    localStorage.setItem('sections-draft', JSON.stringify(this.sections));
    console.log('Draft saved');
  }
  ngOnInit() {
  const savedDraft = localStorage.getItem('sections-draft');
  if (savedDraft) {
    this.sections = JSON.parse(savedDraft);
  }
 }
 isValid(): boolean {
  return this.sections.length > 0 &&
    this.sections.every(section =>
      section.sectionName.trim().length > 0 &&
      section.noOfQuestions !== null &&
      section.noOfQuestions > 0 &&
      section.marksPerQuestion !== null &&
      section.marksPerQuestion > 0
    );
  }
}
