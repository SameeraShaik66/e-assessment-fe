import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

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
  postedOn: string;
  ctaLabel: string;
  ctaDisabled?: boolean;
  badgeAccent?: string;
}

@Component({
  selector: 'app-all-exams',
  imports: [],
  templateUrl: './all-exams.html',
  styleUrl: './all-exams.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AllExams implements OnInit {
  private readonly http = inject(HttpClient);

  private readonly exams = signal<ExamCard[]>([]);

  protected readonly searchTerm = signal<string>('');
  protected readonly statusFilter = signal<StatusFilter>('all');
  protected readonly sort = signal<SortOption>('newest');

  protected readonly statusOptions: Array<{ key: StatusFilter; label: string }> = [
    { key: 'all', label: 'All' },
    { key: 'live', label: 'Live' },
    { key: 'upcoming', label: 'Upcoming' },
    { key: 'closed', label: 'Closed' }
  ];

  protected readonly sortOptions: Array<{ key: SortOption; label: string }> = [
    { key: 'newest', label: 'Newest' },
    { key: 'duration', label: 'Shortest Duration' },
    { key: 'questions', label: 'Most Questions' }
  ];

  protected readonly filteredExams = computed<ExamCard[]>(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const status = this.statusFilter();
    const sortOption = this.sort();

    const filtered = this.exams().filter((exam) => {
      const matchesStatus = status === 'all' || exam.status === status;
      const matchesTerm =
        !term ||
        exam.title.toLowerCase().includes(term) ||
        exam.company.toLowerCase().includes(term) ||
        exam.roleType.toLowerCase().includes(term);

      return matchesStatus && matchesTerm;
    });

    const sorted = [...filtered];
    sorted.sort((a, b) => {
      if (sortOption === 'duration') {
        return a.durationMins - b.durationMins;
      }
      if (sortOption === 'questions') {
        return b.questions - a.questions;
      }
      return this.exams().indexOf(b) - this.exams().indexOf(a);
    });

    return sorted;
  });

  ngOnInit(): void {
    this.loadExams();
  }

  private loadExams(): void {
    this.http.get<ExamCard[]>('data/exams.json').subscribe({
      next: (data) => this.exams.set(data),
      error: () => this.exams.set([]),
    });
  }

  protected onSearch(event: Event): void {
    const value = (event.target as HTMLInputElement | null)?.value ?? '';
    this.searchTerm.set(value);
  }

  protected setStatusFilter(value: StatusFilter): void {
    this.statusFilter.set(value);
  }

  protected setSort(value: SortOption): void {
    this.sort.set(value);
  }

  protected statusLabel(status: ExamStatus): string {
    if (status === 'live') return 'Live';
    if (status === 'upcoming') return 'Upcoming';
    return 'Closed';
  }
}

