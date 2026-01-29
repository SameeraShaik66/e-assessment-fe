// src/app/private/components/my-results/my-results.component.ts

import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  OnInit
} from '@angular/core';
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
import { CardModule } from 'primeng/card';
import { SortEvent } from 'primeng/api';

import type { Exam } from '../../models/exam.model';
import { ExamService } from '../../services/exam.service';

@Component({
  selector: 'app-my-results',
  standalone: true,
  templateUrl: './my-results.component.html',
  styleUrls: ['./my-results.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    TableModule,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    TagModule,
    SelectModule,
    PaginatorModule,
    CardModule
  ]
})
export class MyResultsComponent implements OnInit {

  private readonly router = inject(Router);
  private readonly examService = inject(ExamService);

  protected readonly examsSignal = this.examService.getExamsSignal();
  protected readonly loading = signal(false);

  // filters
  protected readonly statusFilter = signal<string>('');
  protected readonly search = signal('');

  // sorting
  protected readonly sortField = signal<string>('dateAttempted');
  protected readonly sortOrder = signal<number>(-1); // latest first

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

  // ===========================
  // FILTER + SORT
  // ===========================
  protected readonly filteredExams = computed(() => {
    const status = this.statusFilter();
    const searchTerm = this.search().toLowerCase();
    const field = this.sortField();
    const order = this.sortOrder();

    const data = this.examsSignal().filter(exam => {
      const matchesStatus = !status || exam.status === status;
      const matchesSearch =
        !searchTerm || exam.name.toLowerCase().includes(searchTerm);

      return matchesStatus && matchesSearch;
    });

    return [...data].sort((a: any, b: any) => {
      let value1 = a[field];
      let value2 = b[field];

      if (field === 'dateAttempted') {
        value1 = value1 ? new Date(value1).getTime() : 0;
        value2 = value2 ? new Date(value2).getTime() : 0;
      }

      if (value1 == null) return -1 * order;
      if (value2 == null) return 1 * order;

      return value1 < value2 ? -1 * order : value1 > value2 ? 1 * order : 0;
    });
  });

  // ===========================
  // PAGINATION
  // ===========================
  protected readonly pagedExams = computed(() => {
    const start = this.first();
    return this.filteredExams().slice(start, start + this.rows());
  });

  protected readonly totalCount = computed(() => this.filteredExams().length);

  // ===========================
  // LIFECYCLE
  // ===========================
  ngOnInit(): void {
    this.loading.set(true);

    this.examService.loadExamHistory().subscribe({
      next: () => this.loading.set(false),
      error: () => this.loading.set(false)
    });
  }

  // ===========================
  // UI HANDLERS
  // ===========================
  protected setStatusFilter(value: string): void {
    this.statusFilter.set(value);
    this.first.set(0);
  }

  protected setSearch(value: string): void {
    this.search.set(value);
    this.first.set(0);
  }

  protected onPageChange(event: PaginatorState): void {
    this.first.set(event.first ?? 0);
    this.rows.set(event.rows ?? 10);
  }

 protected onSort(event: any): void {
  if (!event.order) {
    // Clear Score sort if user clicks again
    this.sortField.set('');
    this.sortOrder.set(0);
    this.first.set(0);
    return;
  }

  this.sortField.set(event.field);  // will be "score"
  this.sortOrder.set(event.order);  // 1 or -1
  this.first.set(0);
}


  // ===========================
  // STATUS UI
  // ===========================
  protected getSeverity(status: string):
    | 'success'
    | 'info'
    | 'warn'
    | 'danger'
    | 'secondary'
    | 'contrast'
    | null {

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
}