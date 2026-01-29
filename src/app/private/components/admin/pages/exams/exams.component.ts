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
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AdminExamsService } from '../../services/admin-exams.service';
import { AdminExam } from '../../models/admin-examManagement';
import { ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { QuizStateService } from "../../../../services/quiz-state.service";

@Component({
  standalone: true,
  selector: 'app-admin-exams',
  imports: [
    CommonModule,
    RouterModule,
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
  @ViewChild('dt') table!: Table;
  searchText = '';
  selectedStatus: string = 'All';
  first: number = 0;

  exams: AdminExam[] = [];
  selectedExam?: AdminExam;

  statusTabs = [
    { label: 'All', value: 'All' },
    { label: 'Published', value: 'Published' },
    { label: 'Draft', value: 'Draft' },
    { label: 'Closed', value: 'Closed' }
  ];

  actionMenuItems: MenuItem[] = [
    {
      label: 'Edit',
      icon: 'pi pi-pencil',
      command: () => { if (this.selectedExam) this.editExam(this.selectedExam); }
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
  
  loadExams(status: string = 'All'): void {
    this.examService.getExams(status).subscribe({
      next: (response) => {
        this.exams = response.map((exam: any) => ({
          ...exam,
          statusSeverity:
            exam.status === 'Published'
              ? 'success'
              : exam.status === 'Draft'
              ? 'info'
              : 'danger'
        }));
      },
      error: (err) => {
        console.error('Failed to load exams', err);
      }
    });
  }

  selectStatus(status: string): void {
    if (this.selectedStatus === status) return;

    this.selectedStatus = status;
    this.first = 0;
    this.loadExams(status);
  }



  openMenu(menu: any, event: Event, exam: AdminExam): void {
    event.stopPropagation();
    this.selectedExam = exam;
    this.actionMenuItems = this.buildMenuItems(exam);
    menu.toggle(event);
  }


  editExam(exam: AdminExam): void {
    this.router.navigate(['edit', exam.id], {
      relativeTo: this.route
    });
  }


  deleteExam(exam: any): void {
    this.examService.deleteExam(exam.id).subscribe({
      next: () => {
        console.log('Exam deleted successfully');
        this.loadExams(this.selectedStatus);
      },
      error: (err) => {
        console.error('Failed to delete exam', err);
      }
    });
  }

  publishExam(exam: any): void {
    this.examService.publishExam(exam.id).subscribe({
      next: () => {
        this.selectedStatus = 'All';
        this.loadExams('All');
      }
    });
  }

  buildMenuItems(exam: AdminExam): MenuItem[] {
    const items: MenuItem[] = [
      {
        label: 'Edit',
        icon: 'pi pi-pencil',
        command: () => this.editExam(exam)
      },
      {
        label: 'Delete',
        icon: 'pi pi-trash',
        command: () => { if (this.selectedExam) this.deleteExam(this.selectedExam); }
      }
    ];

    if (exam.status === 'Published') {
      items.push({
        label: 'Convert to Draft',
        icon: 'pi pi-refresh',
        command: () => this.convertToDraft(exam)
      });
    } else if( exam.status === 'Draft') {
      items.push({
        label: 'Publish',
        icon: 'pi pi-upload',
        command: () => this.publishExam(exam)
      });
    }

    return items;
  }

  convertToDraft(exam: AdminExam): void {
    this.examService.draftExam(exam.id).subscribe({
      next: () => {
        this.selectedStatus = 'All';
        this.loadExams('All');
      }
    });
  }

  createNewExam(): void {
    this.quizStateService.clear();
    this.router.navigate(['/admin/exams/create']);
  }


  constructor(private examService: AdminExamsService, private router: Router, private route: ActivatedRoute, private quizStateService: QuizStateService) {}
}
