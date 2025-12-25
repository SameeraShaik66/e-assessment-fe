import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ExamFilterPipe } from './examFilter.pipe';
import { AdminExamsService } from '../../services/admin-exams.service';

@Component({
  standalone: true,
  selector: 'app-admin-exams',
  imports: [
    CommonModule,
    TableModule,
    TagModule,
    ButtonModule,
    DialogModule,
    InputTextModule,
    SelectModule,
    FormsModule,
    ExamFilterPipe
  ],
  templateUrl: './exams.component.html',
  styleUrls: ['./exams.component.scss']
})
export class AdminExamsComponent implements OnInit {

  constructor(
  private examsService: AdminExamsService,
  private route: ActivatedRoute,
  private messageService: MessageService
) {}

  /* ---------- UI STATES ---------- */
  loading = true;
  error = false;
  selectedExamId?: number;

  /* ---------- DATA ---------- */
  exams: any[] = [];

  /* ---------- DIALOG ---------- */
  showDialog = false;
  isEdit = false;
  showDeleteDialog = false;
  examToDelete: any = null;


  examForm: any = {
    id: null,
    title: '',
    duration: '',
    totalQuestions: null,
    status: ''
  };

  /* ---------- FILTERS ---------- */
  searchText = '';
  selectedStatus: string | null = null;

  statusOptions = [
    { label: 'All', value: null },
    { label: 'Active', value: 'ACTIVE' },
    { label: 'Draft', value: 'DRAFT' },
    { label: 'Closed', value: 'CLOSED' }
  ];

  /* ---------- LIFECYCLE ---------- */
  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.selectedExamId = params['examId']
        ? Number(params['examId'])
        : undefined;

      this.loadExams();
    });
  }

  /* ---------- API ---------- */
  loadExams(): void {
    this.loading = true;
    this.error = false;

    this.examsService.getExams().subscribe({
      next: (res) => {
        this.exams = res;
        this.loading = false;
      },
      error: () => {
        this.error = true;
        this.loading = false;
      }
    });
  }

  /* ---------- HELPERS ---------- */
  isSelected(exam: any): boolean {
    return exam.id === this.selectedExamId;
  }

  /* ---------- DIALOG ACTIONS ---------- */
  openAddDialog(): void {
    this.isEdit = false;
    this.examForm = {
      id: null,
      title: '',
      duration: '',
      totalQuestions: null,
      status: ''
    };
    this.showDialog = true;
  }

  openEditDialog(exam: any): void {
    this.isEdit = true;
    this.examForm = { ...exam };
    this.showDialog = true;
  }

  saveExam(): void {
  if (this.isEdit && this.examForm.id) {
    this.examsService.updateExam(this.examForm.id, this.examForm)
      .subscribe({
        next: () => {
          this.showSuccess('Exam Updated', 'Exam updated successfully');
          this.showDialog = false;
          this.loadExams();
        },
        error: () => {
          this.showError('Failed to update exam');
        }
      });
  } else {
    this.examsService.createExam(this.examForm)
      .subscribe({
        next: () => {
          this.showSuccess('Exam Created', 'New exam created successfully');
          this.showDialog = false;
          this.loadExams();
        },
        error: () => {
          this.showError('Failed to create exam');
        }
      });
  }
}


  confirmDelete(exam: any): void {
  this.examToDelete = exam;
  this.showDeleteDialog = true;
}

deleteExam(): void {
  if (!this.examToDelete) return;

  this.examsService.deleteExam(this.examToDelete.id)
    .subscribe({
      next: () => {
        this.showSuccess('Exam Deleted', 'Exam deleted successfully');
        this.showDeleteDialog = false;
        this.examToDelete = null;
        this.loadExams();
      },
      error: () => {
        this.showError('Failed to delete exam');
        this.showDeleteDialog = false;
        this.examToDelete = null;
      }
    });
}


showSuccess(summary: string, detail: string) {
  this.messageService.add({
    severity: 'success',
    summary,
    detail
  });
}

showError(detail: string) {
  this.messageService.add({
    severity: 'error',
    summary: 'Error',
    detail
  });
}


}
