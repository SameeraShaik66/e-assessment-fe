import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
  DestroyRef
} from '@angular/core';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { TableModule } from 'primeng/table';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { TagModule } from 'primeng/tag';
import { SelectModule } from 'primeng/select';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { CardModule } from 'primeng/card';

import {
  QuizService,
  QuizSearchResponse
} from '../../../core/services/quiz.service';

type ExamStatus = 'live' | 'upcoming' | 'closed';
type StatusFilter = ExamStatus | 'all';

interface ExamCard {
  id: string;
  title: string;
  company: string;
  roleType: string;
  durationMins: number;
  questions: number;
  status: ExamStatus;
  startsAt?: string;
  postedAt: Date;
  postedOnLabel: string;
  ctaLabel: string;
  ctaDisabled?: boolean;
}

@Component({
  selector: 'app-all-exams',
  standalone: true,
  imports: [
    RouterModule,
    FormsModule,
    CommonModule,
    TableModule,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    TagModule,
    SelectModule,
    PaginatorModule,
    CardModule
  ],
  templateUrl: './all-exams.html',
  styleUrl: './all-exams.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AllExams implements OnInit {
  private readonly quizService = inject(QuizService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly exams = signal<ExamCard[]>([]);
  protected readonly loading = signal(false);

  // ===========================
  // FILTERS
  // ===========================
  protected readonly statusFilter = signal<StatusFilter>('all');
  protected readonly search = signal('');
  protected readonly companySearch = signal('');

  // ===========================
  // PAGINATION
  // ===========================
  protected readonly first = signal(0);
  protected readonly rows = signal(10);
  protected readonly pageSizeOptions = [10, 20, 30];

  // ===========================
  // STATUS BUTTON OPTIONS
  // ===========================
  protected readonly statusOptions = [
    { key: 'all', label: 'All' },
    { key: 'live', label: 'Live' },
    { key: 'upcoming', label: 'Upcoming' },
    { key: 'closed', label: 'Closed' }
  ];

  // ===========================
  // FILTERED DATA
  // ===========================
  protected readonly filteredExams = computed(() => {
    const status = this.statusFilter();
    const searchTerm = this.search().toLowerCase();
    const companyTerm = this.companySearch().toLowerCase();

    return this.exams().filter(exam => {
      const matchesStatus =
        status === 'all' || exam.status === status;

      const matchesExamSearch =
        !searchTerm || exam.title.toLowerCase().includes(searchTerm);

      const matchesCompanySearch =
        !companyTerm || exam.company.toLowerCase().includes(companyTerm);

      return matchesStatus && matchesExamSearch && matchesCompanySearch;
    });
  });

  // ===========================
  // PAGED DATA
  // ===========================
  protected readonly pagedExams = computed(() => {
    const start = this.first();
    return this.filteredExams().slice(start, start + this.rows());
  });

  protected readonly totalCount = computed(
    () => this.filteredExams().length
  );

  // ===========================
  // LIFECYCLE
  // ===========================
  ngOnInit(): void {
    this.loadExams();
  }

  private loadExams(): void {
    this.loading.set(true);

    this.quizService
      .searchQuizzes()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data: QuizSearchResponse[]) => {
          const mapped = data.map(q => this.mapQuizToExamCard(q));

          // ✅ Newest exams first
          mapped.sort(
            (a, b) => b.postedAt.getTime() - a.postedAt.getTime()
          );

          this.exams.set(mapped);
          this.loading.set(false);
        },
        error: () => {
          this.exams.set([]);
          this.loading.set(false);
        }
      });
  }

  // ===========================
  // MAP API → UI MODEL
  // ===========================
  private mapQuizToExamCard(quiz: QuizSearchResponse): ExamCard {
    const now = new Date();
    const effectiveFrom = new Date(quiz.effectiveFrom);
    const expiresAt = new Date(quiz.expiresAt);

    let status: ExamStatus;
    let startsAt: string | undefined;
    let ctaLabel: string;
    let ctaDisabled = false;

    if (quiz.isAttempted) {
      status = 'closed';
      ctaLabel = 'View Results';
      ctaDisabled = false;
    } else if (now < effectiveFrom) {
      status = 'upcoming';
      const date = effectiveFrom.toLocaleDateString('en-GB');
      startsAt = `Starts ${date}`;
      ctaLabel = `Attempt Starts: ${date}`;
      ctaDisabled = true;
    } else if (now <= expiresAt) {
      status = 'live';
      ctaLabel = 'Attempt Now';
    } else {
      status = 'closed';
      ctaLabel = 'Closed';
      ctaDisabled = true;
    }

    return {
      id: quiz.id.toString(),
      title: quiz.title,
      company: quiz.category,
      roleType: quiz.category,
      durationMins: Math.floor(quiz.timeLimitSeconds / 60),
      questions: quiz.questionCount,
      status,
      startsAt,
      postedAt: effectiveFrom,
      postedOnLabel: effectiveFrom.toLocaleDateString(),
      ctaLabel,
      ctaDisabled
    };
  }

  // ===========================
  // UI HANDLERS
  // ===========================
  protected setStatusFilter(value: StatusFilter): void {
    this.statusFilter.set(value);
    this.first.set(0);
  }

  protected setSearch(value: string): void {
    this.search.set(value);
    this.first.set(0);
  }

  protected setCompanySearch(value: string): void {
    this.companySearch.set(value);
    this.first.set(0);
  }

  protected onPageChange(event: PaginatorState): void {
    this.first.set(event.first ?? 0);
    this.rows.set(event.rows ?? 10);
  }

  // ===========================
  // STATUS UI HELPERS
  // ===========================
  protected statusLabel(status: ExamStatus): string {
    return status === 'live'
      ? 'Live'
      : status === 'upcoming'
      ? 'Upcoming'
      : 'Closed';
  }

  protected getSeverity(
    status: ExamStatus
  ):
    | 'success'
    | 'info'
    | 'warn'
    | 'danger'
    | 'secondary'
    | 'contrast'
    | null
    | undefined {
    switch (status) {
      case 'live':
        return 'success';
      case 'upcoming':
        return 'info';
      case 'closed':
        return 'danger';
      default:
        return 'secondary';
    }
  }
}