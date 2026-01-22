import {
  Component,
  ChangeDetectionStrategy,
  signal,
  OnInit
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';

import { TableModule } from 'primeng/table';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { PaginatorModule } from 'primeng/paginator';
import { ExamOption } from '../../../../models/exam-option.model';

import {
  AdminLeaderboardService
} from '../../services/admin-leaderboard.service';

import { LeaderboardRow } from '../../../../models/leaderboard.model';

@Component({
  selector: 'app-leaderboard',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    InputTextModule,
    ButtonModule,
    PaginatorModule
  ],
  templateUrl: './leaderboard.component.html',
  styleUrls: ['./leaderboard.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LeaderboardComponent implements OnInit {

  private searchDebounceTimer: any;

  // table
  rows = signal<LeaderboardRow[]>([]);
  totalRecords = signal(0);
  loading = signal(false);

  page = signal(0);
  size = signal(10);

  // filters
  search = signal('');
  exam = signal<string | null>(null);
  branch = signal<string | null>(null);
  year = signal<number | null>(null);
  
  exams = signal<{ id: number; title: string }[]>([]);
  branches = signal<string[]>([]);
  years = signal<number[]>([
  2026,
  2025,
  2024,
  2023,
  2022
]);


  constructor(private leaderboardService: AdminLeaderboardService) {}

  ngOnInit(): void {
  this.loadExams();
  this.loadLeaderboard();
}

loadExams(): void {
  this.leaderboardService.getExamOptions().subscribe({
    next: res => this.exams.set(res),
    error: () => this.exams.set([])
  });
}

 loadLeaderboard(): void {
  this.loading.set(true);

  const selectedExam = this.exams().find(
    e => e.id === Number(this.exam())
  );

  this.leaderboardService
    .getLeaderboard(
      this.page(),
      this.size(),
      selectedExam?.title,
      this.branch() ?? undefined,
      this.year() ?? undefined,
      this.search() ?? undefined
    )
    .subscribe({
      next: res => {

        this.rows.set(res.data);
        this.totalRecords.set(res.pagination.totalElements);

        const uniqueBranches = Array.from(
          new Set(
            this.rows()
              .map(r=> r.branch)
              .filter((b): b is string => !!b)
          )
        ) as string[];

        this.branches.set(uniqueBranches);
        this.loading.set(false);
      },
      error: err => {
        console.error('Leaderboard error', err);
        this.rows.set([]);
        this.totalRecords.set(0);
        this.loading.set(false);
      }
    });
}



  onPageChange(event: any): void {
    this.page.set(event.page);
    this.size.set(event.rows);
    this.loadLeaderboard();
  }

  setSearch(value: string): void {
    this.search.set(value);
    this.page.set(0);

    clearTimeout(this.searchDebounceTimer);
    this.searchDebounceTimer = setTimeout(() => {
      this.loadLeaderboard();
    }, 300);
  }

  setExam(value: string | null): void {
  this.exam.set(value);
  this.branch.set(null);
  this.page.set(0);
  this.loadLeaderboard();
}


  setBranch(value: string | null): void {
    this.branch.set(value);
    this.page.set(0);
    this.loadLeaderboard();
  }

  setYear(value: number | null): void {
  this.year.set(value);
  this.page.set(0);
  this.loadLeaderboard();
}

resetFilters(): void {
  this.search.set('');
  this.exam.set(null);
  this.branch.set(null);
  this.year.set(null);
  this.page.set(0);
  this.loadLeaderboard();
}


  // ===== helpers =====

  formatScore(score: number | null, max: number | null): string {
    if (score == null || max == null) return '-';
    return `${score} / ${max}`;
  }

  formatDuration(seconds: number | null): string {
    if (seconds == null) return '-';

    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;

    return `${h.toString().padStart(2, '0')}:${m
      .toString()
      .padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }

  
  /* ================= CSV EXPORT ================= */
  exportCsvCurrentPage(): void {
    const data = this.rows();
    if (!data.length) return;

    const headers = [
      'Rank',
      'Name',
      'User ID',
      'Score',
      'Max Score',
      'Time Taken (sec)',
      'Branch',
      'Exam'
    ];

    const rows = data.map((r, i) => [
      r.rank ?? (this.page() * this.size() + i + 1),
      r.studentName,
      r.studentId,
      r.score ?? '',
      r.maxScore ?? '',
      r.timeTaken ?? '',
      r.branch ?? '',
      r.exam ?? ''
    ]);

    const csv = [headers, ...rows]
      .map(row => row.map(v => `"${v}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `leaderboard_page_${this.page() + 1}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  getStartRecord(): number {
    return this.totalRecords() === 0 ? 0 : this.page() * this.size() + 1;
  }

  getEndRecord(): number {
    return Math.min(
      (this.page() + 1) * this.size(),
      this.totalRecords()
    );
  }

  getBranchClass(branch: string | null): string {
  if (!branch) return 'branch-default';

  const b = branch.toLowerCase();

  if (b.includes('comp')) return 'branch-cs';
  if (b.includes('elect')) return 'branch-ece';
  if (b.includes('mech')) return 'branch-mech';

  return 'branch-default';
}


}


