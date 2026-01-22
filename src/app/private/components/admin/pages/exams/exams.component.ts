import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { MenuModule } from 'primeng/menu';
import { MenuItem } from 'primeng/api';

import { ExamFilterPipe } from './examFilter.pipe';

@Component({
  standalone: true,
  selector: 'app-admin-exams',
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    TagModule,
    ButtonModule,
    InputTextModule,
    MenuModule,
    ExamFilterPipe
  ],
  templateUrl: './exams.component.html',
  styleUrls: ['./exams.component.scss']
})
export class AdminExamsComponent implements OnInit {

  searchText = '';
  selectedStatus: string | null = null;

  exams: any[] = [];
  selectedExam: any;

  statusTabs = [
    { label: 'All', value: null },
    { label: 'Published', value: 'ACTIVE' },
    { label: 'Draft', value: 'DRAFT' },
    { label: 'Closed', value: 'CLOSED' }
  ];

  actionMenuItems: MenuItem[] = [
    {
      label: 'Edit',
      icon: 'pi pi-pencil',
      command: () => this.editExam(this.selectedExam)
    },
    {
      label: 'Delete',
      icon: 'pi pi-trash',
      command: () => this.deleteExam(this.selectedExam)
    },
    {
      label: 'Publish',
      icon: 'pi pi-upload',
      command: () => this.publishExam(this.selectedExam)
    }
  ];

  ngOnInit(): void {
    this.loadExams();
  }

  loadExams(): void {
    this.exams = [
      {
        id: 1,
        title: 'Frontend Developer Assessment',
        status: 'ACTIVE',
        statusLabel: 'Published',
        statusSeverity: 'success',
        type: 'Full-Time',
        startDate: '2024-10-15',
        candidates: 82
      },
      {
        id: 2,
        title: 'Product Design Internship Challenge',
        status: 'ACTIVE',
        statusLabel: 'Published',
        statusSeverity: 'success',
        type: 'Internship',
        startDate: '2024-10-12',
        candidates: 156
      },
      {
        id: 3,
        title: 'Backend Engineer Coding Test',
        status: 'DRAFT',
        statusLabel: 'Draft',
        statusSeverity: 'info',
        type: 'Full-Time',
        startDate: '2024-10-20',
        candidates: 0
      },
      {
        id: 4,
        title: 'UX/UI Case Study Submission',
        status: 'CLOSED',
        statusLabel: 'Closed',
        statusSeverity: 'danger',
        type: 'Internship',
        startDate: '2024-09-01',
        candidates: 120
      }
    ];
  }

  selectStatus(status: string | null): void {
    this.selectedStatus = status;
  }

  openMenu(menu: any, event: Event, exam: any): void {
    event.stopPropagation();       // 🔴 REQUIRED
    this.selectedExam = exam;
    menu.toggle(event);
  }

  editExam(exam: any): void {
    console.log('Edit exam', exam);
  }

  deleteExam(exam: any): void {
    console.log('Delete exam', exam);
  }

  publishExam(exam: any): void {
    console.log('Publish exam', exam);
  }
}
