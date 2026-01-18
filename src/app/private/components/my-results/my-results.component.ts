import { ChangeDetectionStrategy, Component, computed, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { TagModule } from 'primeng/tag';
import { SelectModule } from 'primeng/select';

import type { Exam, ExamStatus } from '../../models/exam.model';
import { ExamService } from '../../services/exam.service';

@Component({
  selector: 'app-my-results',
  templateUrl: './my-results.component.html',
  styleUrls: ['./my-results.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, TableModule, IconFieldModule, InputIconModule, InputTextModule, TagModule, SelectModule]
})
export class MyResultsComponent implements OnInit {

  private readonly router = inject(Router);
  private readonly examService = inject(ExamService);
  protected readonly examsSignal = this.examService.getExamsSignal();
  protected readonly loading = signal(false);
  protected globalFilter = '';
  protected statusFilterValue = '';

  protected statuses = [
    { label: 'Passed', value: 'Passed' },
    { label: 'Failed', value: 'Failed' },
    { label: 'In Review', value: 'In Review' }
  ];

  ngOnInit(): void {
    this.loading.set(true);
    this.examService.loadExamHistory().subscribe({
      next: () => this.loading.set(false),
      error: () => this.loading.set(false)
    });
  }

  protected getSeverity(status: string): 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast' | null {
    switch (status) {
      case 'Passed': return 'success';
      case 'Failed': return 'danger';
      case 'In Review': return 'info';
      default: return 'secondary';
    }
  }

  protected viewResults(exam: Exam) {
    this.router.navigate(['/private', 'result', exam.id]);
  }

  protected showDetails(exam: Exam) {
    this.router.navigate(['/private', 'exam', exam.id, 'details']);
  }
}
