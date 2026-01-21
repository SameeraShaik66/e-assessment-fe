import {ChangeDetectionStrategy,Component,OnInit,computed,inject,signal,DestroyRef} from '@angular/core';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TableModule } from 'primeng/table';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { TagModule } from 'primeng/tag';
import { SelectModule } from 'primeng/select';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { QuizService, QuizSearchResponse } from '../../../core/services/quiz.service';

type ExamStatus = 'live' | 'upcoming' | 'closed';
type StatusFilter = ExamStatus | 'all';
type SortOption = 'newest' | 'duration' | 'questions';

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
  imports: [RouterModule, FormsModule, TableModule, IconFieldModule, InputIconModule, InputTextModule, TagModule, SelectModule, PaginatorModule],
  templateUrl: './all-exams.html',
  styleUrl: './all-exams.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AllExams implements OnInit {
  private readonly quizService = inject(QuizService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly exams = signal<ExamCard[]>([]);
  protected readonly loading = signal(false);

  // filters
  protected readonly statusFilter = signal<StatusFilter>('all');
  protected readonly sort = signal<SortOption>('newest');
  protected readonly search = signal('');

  // pagination
  protected readonly first = signal(0);
  protected readonly rows = signal(10);
  protected readonly pageSizeOptions = [10, 20, 30];

  protected readonly statusOptions = [
    { key: 'all', label: 'All' },
    { key: 'live', label: 'Live' },
    { key: 'upcoming', label: 'Upcoming' },
    { key: 'closed', label: 'Closed' }
  ];

  protected readonly sortOptions = [
    { key: 'newest', label: 'Newest' },
    { key: 'duration', label: 'Shortest Duration' },
    { key: 'questions', label: 'Most Questions' }
  ];

  // filtered + sorted
  protected readonly filteredExams = computed(() => {
    const status = this.statusFilter();
    const sortOption = this.sort();
    const searchTerm = this.search().toLowerCase();

    const filtered = this.exams().filter(exam => {
      const matchesStatus = status === 'all' || exam.status === status;
      const matchesSearch = !searchTerm || exam.title.toLowerCase().includes(searchTerm);
      return matchesStatus && matchesSearch;
    });

    return [...filtered].sort((a, b) => {
      if (sortOption === 'duration') return a.durationMins - b.durationMins;
      if (sortOption === 'questions') return b.questions - a.questions;
      return b.postedAt.getTime() - a.postedAt.getTime(); // ✅ newest
    });
  });

  // pagination
  protected readonly pagedExams = computed(() => {
    const start = this.first();
    return this.filteredExams().slice(start, start + this.rows());
  });

  protected readonly totalCount = computed(() => this.filteredExams().length);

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
          this.exams.set(data.map((q: QuizSearchResponse) => this.mapQuizToExamCard(q)));
          this.loading.set(false);
        },
        error: () => {
          this.exams.set([]);
          this.loading.set(false);
        }
      });
  }

  private mapQuizToExamCard(quiz: QuizSearchResponse): ExamCard {
    const now = new Date();
    const effectiveFrom = new Date(quiz.effectiveFrom);
    const expiresAt = new Date(quiz.expiresAt);

    let status: ExamStatus;
    let startsAt: string | undefined;
    let ctaLabel: string;
    let ctaDisabled: boolean | undefined;

    if (now < effectiveFrom) {
      status = 'upcoming';
      startsAt = `Starts ${effectiveFrom.toLocaleDateString()}`;
      const day = effectiveFrom.getDate().toString().padStart(2, '0');
      const month = (effectiveFrom.getMonth() + 1).toString().padStart(2, '0');
      const year = effectiveFrom.getFullYear();
      const formattedDate = `${day}/${month}/${year}`;
      ctaLabel = `Attempt (Starts:${formattedDate})`;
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

  protected setStatusFilter(value: StatusFilter): void {
    this.statusFilter.set(value);
    this.first.set(0);
  }

  protected setSort(value: SortOption): void {
    this.sort.set(value);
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

  protected statusLabel(status: ExamStatus): string {
    return status === 'live' ? 'Live' : status === 'upcoming' ? 'Upcoming' : 'Closed';
  }

  protected getSeverity(status: string): "success" | "info" | "warn" | "danger" | "secondary" | "contrast" | null | undefined {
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
