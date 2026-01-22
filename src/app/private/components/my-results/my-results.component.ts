// src/app/private/components/my-results/my-results.component.ts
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
import { PaginatorModule, PaginatorState } from 'primeng/paginator';

import type { Exam, ExamStatus } from '../../models/exam.model';
import { ExamService } from '../../services/exam.service';

@Component({
  selector: 'app-my-results',
  templateUrl: './my-results.component.html',
  styleUrls: ['./my-results.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, TableModule, IconFieldModule, InputIconModule, InputTextModule, TagModule, SelectModule, PaginatorModule]
})
export class MyResultsComponent implements OnInit {

  private readonly router = inject(Router);
  private readonly examService = inject(ExamService);
  protected readonly examsSignal = this.examService.getExamsSignal();
  protected readonly loading = signal(false);
  protected readonly statusFilter = signal<string>('');
  protected readonly search = signal('');

  // pagination
  protected readonly first = signal(0);
  protected readonly rows = signal(10);
  protected readonly pageSizeOptions = [10, 20, 30];

  protected statuses = [
    { label: 'All', value: '' },
    { label: 'Passed', value: 'Passed' },
    { label: 'Failed', value: 'Failed' },
    { label: 'In Review', value: 'In Review' }
  ];

  // filtered + sorted
  protected readonly filteredExams = computed(() => {
    const status = this.statusFilter();
    const searchTerm = this.search().toLowerCase();

    const exams = this.examsSignal();
    const filtered = exams.filter(exam => {
      const matchesStatus = !status || exam.status === status;
      const matchesSearch = !searchTerm || exam.name.toLowerCase().includes(searchTerm);
      return matchesStatus && matchesSearch;
    });

    return filtered;
  });

  // pagination
  protected readonly pagedExams = computed(() => {
    const start = this.first();
    return this.filteredExams().slice(start, start + this.rows());
  });

  protected readonly totalCount = computed(() => this.filteredExams().length);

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

  protected setStatusFilter(value: string): void {
    this.statusFilter.set(value);
    this.first.set(0);
  }

  protected setSearch(value: string): void {
    this.search.set(value);
    this.first.set(0);
  }

  protected onPageSizeChange(value: number): void {
    this.rows.set(Number(value));
    this.first.set(0);
  }

  protected onPageChange(event: PaginatorState): void {
    this.first.set(event.first ?? 0);
    this.rows.set(event.rows ?? 10);
  }
}
