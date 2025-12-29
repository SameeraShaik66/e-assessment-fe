// src/app/private/components/my-results/my-results.component.ts
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';

// imports for PrimeNG button classes are not required here; ngClass comes from CommonModule
import type { Exam, ExamStatus } from '../../models/exam.model';
import { ExamService } from '../../services/exam.service';

@Component({
  selector: 'app-my-results',
  templateUrl: './my-results.component.html',
  styleUrls: ['./my-results.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule]
})
export class MyResultsComponent {
  private readonly router = inject(Router);
  private readonly examService = inject(ExamService);

  // UI state signals
  protected readonly search = signal('');
  protected readonly statusFilter = signal<'All' | ExamStatus>('All');
  protected readonly page = signal(1);

  // pagination config
  protected readonly pageSize = 6;

  // base exams signal from service
  private readonly examsSignal = this.examService.getExamsSignal();

  // computed filtered list based on search & status
  protected readonly filteredExams = computed(() => {
    const q = this.search().trim().toLowerCase();
    const status = this.statusFilter();
    return this.examsSignal().filter((exam) => {
      const matchesText = q ? exam.name.toLowerCase().includes(q) : true;
      const matchesStatus = status === 'All' ? true : exam.status === status;
      return matchesText && matchesStatus;
    });
  });

  // computed paginated slice
  protected readonly pagedExams = computed(() => {
    const all = this.filteredExams();
    const start = (this.page() - 1) * this.pageSize;
    return all.slice(start, start + this.pageSize);
  });

  // total count (computed)
  protected readonly totalCount = computed(() => this.filteredExams().length);

  // page count (computed)
  protected readonly pageCount = computed(() => Math.max(1, Math.ceil(this.totalCount() / this.pageSize)));

  // ---------------------------
  // Helper methods used by template
  // ---------------------------

  /** Return the 1-based index of the last item shown on the current page */
  protected endIndex(): number {
    const end = this.page() * this.pageSize;
    return Math.min(end, this.totalCount());
  }

  /** Return an array of page numbers [1, 2, ..., pageCount()] for *ngFor */
  protected pageNumbers(): number[] {
    const n = this.pageCount();
    const result: number[] = [];
    for (let i = 1; i <= n; i++) result.push(i);
    return result;
  }

  // ---------------------------
  // Event handlers
  // ---------------------------

  protected onSearchChange(value: string) {
    this.search.set(value);
    this.page.set(1);
  }

  protected onStatusChange(value: 'All' | ExamStatus) {
    this.statusFilter.set(value);
    this.page.set(1);
  }

  protected goToPage(p: number) {
    if (p < 1) p = 1;
    if (p > this.pageCount()) p = this.pageCount();
    this.page.set(p);
  }

  protected viewResults(exam: Exam) {
    this.router.navigate(['/private', 'result', exam.id]);
  }

  protected showDetails(exam: Exam) {
    this.router.navigate(['/private', 'exam', exam.id, 'details']);
  }
}