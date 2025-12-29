import { Component, ChangeDetectionStrategy, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { SelectModule } from 'primeng/select';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { PaginatorModule } from 'primeng/paginator';

type Candidate = {
  rank: number;
  name: string;
  id: string;
  score: string;
  time: string;
  branch: string;
  year: number;
  exam: string;
};

@Component({
  selector: 'app-leaderboard',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    SelectModule,
    InputTextModule,
    ButtonModule,
    PaginatorModule
  ],
  templateUrl: './leaderboard.component.html',
  styleUrls: ['./leaderboard.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LeaderboardComponent {

  private allData: Candidate[] = [
    { rank: 1, name: 'Priya Sharma', id: 'CS101', score: '95/100', time: '01:25:30', branch: 'Computer Science', year: 2024, exam: 'SDE Intern - Summer 2024' },
    { rank: 2, name: 'Rohan Verma', id: 'EE202', score: '92/100', time: '01:30:15', branch: 'Electronics', year: 2024, exam: 'SDE Intern - Summer 2024' },
    { rank: 3, name: 'Anjali Singh', id: 'CS102', score: '90/100', time: '01:15:45', branch: 'Computer Science', year: 2024, exam: 'SDE Intern - Summer 2024' },
    { rank: 4, name: 'Vikram Rathod', id: 'ME301', score: '88/100', time: '01:45:00', branch: 'Mechanical', year: 2024, exam: 'SDE Intern - Summer 2024' },
    { rank: 5, name: 'Sneha Gupta', id: 'CS103', score: '85/100', time: '01:22:10', branch: 'Computer Science', year: 2024, exam: 'SDE Intern - Summer 2024' }
  ];

  data = signal<Candidate[]>(this.allData);

  search = signal('');
  selectedExam = signal<string | null>(this.allData[0].exam);
  selectedBranch = signal<string | null>(null);
  selectedYear = signal<number | null>(null);

  page = signal(1);
  rowsPerPage = signal(5);

  examOptions = computed(() =>
    [...new Set(this.data().map(d => d.exam))]
      .map(e => ({ label: e, value: e }))
  );

  branchOptions = computed(() => [
    { label: 'All Branches', value: null },
    ...[...new Set(this.data().map(d => d.branch))]
      .map(b => ({ label: b, value: b }))
  ]);

  yearOptions = computed(() => [
    { label: 'All Years', value: null },
    ...[...new Set(this.data().map(d => d.year))]
      .sort((a, b) => b - a)
      .map(y => ({ label: String(y), value: y }))
  ]);

  filtered = computed(() =>
    this.data().filter(d =>
      (!this.selectedExam() || d.exam === this.selectedExam()) &&
      (!this.selectedBranch() || d.branch === this.selectedBranch()) &&
      (!this.selectedYear() || d.year === this.selectedYear()) &&
      (!this.search() || d.name.toLowerCase().includes(this.search().toLowerCase()) || d.id.toLowerCase().includes(this.search().toLowerCase()))
    )
  );

  paginated = computed(() => {
    const start = (this.page() - 1) * this.rowsPerPage();
    return this.filtered().slice(start, start + this.rowsPerPage());
  });

  startIndex = computed(() =>
    this.filtered().length === 0 ? 0 : (this.page() - 1) * this.rowsPerPage() + 1
  );

  endIndex = computed(() =>
    Math.min(this.filtered().length, this.page() * this.rowsPerPage())
  );

  firstRow = computed(() =>
    (this.page() - 1) * this.rowsPerPage()
  );

  setSearch(v: string) { this.search.set(v); this.page.set(1); }
  setExam(v: string) { this.selectedExam.set(v); this.page.set(1); }
  setBranch(v: string | null) { this.selectedBranch.set(v); this.page.set(1); }
  setYear(v: number | null) { this.selectedYear.set(v); this.page.set(1); }

  onPageChange(e: { page?: number; rows?: number }) {
    this.page.set((e.page ?? 0) + 1);
    this.rowsPerPage.set(e.rows ?? this.rowsPerPage());
  }

  exportCsvCurrentPage() {
    console.log('CSV export');
  }
}
