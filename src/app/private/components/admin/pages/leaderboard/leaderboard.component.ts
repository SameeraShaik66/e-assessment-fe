import { Component, ChangeDetectionStrategy, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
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
    TableModule,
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

  /* ---------- DATA ---------- */
  private allData: Candidate[] = [
    { rank: 1, name: 'Priya Sharma', id: 'CS101', score: '95/100', time: '01:25:30', branch: 'Computer Science', year: 2024, exam: 'SDE Intern - Summer 2024' },
    { rank: 2, name: 'Rohan Verma', id: 'EE202', score: '92/100', time: '01:30:15', branch: 'Electronics', year: 2024, exam: 'SDE Intern - Summer 2024' },
    { rank: 3, name: 'Anjali Singh', id: 'CS102', score: '90/100', time: '01:15:45', branch: 'Computer Science', year: 2024, exam: 'SDE Intern - Summer 2024' },
    { rank: 4, name: 'Vikram Rathod', id: 'ME301', score: '88/100', time: '01:45:00', branch: 'Mechanical', year: 2024, exam: 'SDE Intern - Summer 2024' },
    { rank: 5, name: 'Sneha Gupta', id: 'CS103', score: '85/100', time: '01:22:10', branch: 'Computer Science', year: 2024, exam: 'SDE Intern - Summer 2024' }
  ];

  data = signal<Candidate[]>(this.allData);

  /* ---------- FILTER STATE ---------- */
  search = signal('');
  selectedExam = signal<string | null>(this.allData[0]?.exam ?? null);
  selectedBranch = signal<string | null>(null);
  selectedYear = signal<number | null>(null);

  /* ---------- DROPDOWN OPTIONS ---------- */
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

  /* ---------- FILTERED DATA ---------- */
  filtered = computed(() =>
    this.data().filter(d =>
      (!this.selectedExam() || d.exam === this.selectedExam()) &&
      (!this.selectedBranch() || d.branch === this.selectedBranch()) &&
      (!this.selectedYear() || d.year === this.selectedYear()) &&
      (!this.search() ||
        d.name.toLowerCase().includes(this.search().toLowerCase()) ||
        d.id.toLowerCase().includes(this.search().toLowerCase()))
    )
  );

  /* ---------- ACTIONS ---------- */
  setSearch(v: string) { this.search.set(v); }
  setExam(v: string) { this.selectedExam.set(v); }
  setBranch(v: string | null) { this.selectedBranch.set(v); }
  setYear(v: number | null) { this.selectedYear.set(v); }

  exportCsvCurrentPage() {
    console.log('CSV export');
  }
}
