import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ChartModule } from 'primeng/chart';
import { ButtonModule } from 'primeng/button';
import { Router } from '@angular/router';

import { AdminDashboardService } from '../../services/admin-dashboard.service';

@Component({
  standalone: true,
  selector: 'app-admin-dashboard',
  imports: [
    CommonModule,
    CardModule,
    TableModule,
    TagModule,
    ChartModule,
    ButtonModule
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class AdminDashboardComponent implements OnInit {

  constructor(
    private router: Router,
    private dashboardService: AdminDashboardService
  ) {}

  /* ---------- UI STATES ---------- */
  loading = true;
  error = false;

  /* ---------- STATS ---------- */
  stats: any[] = [];

  /* ---------- RECENT ACTIVITY ---------- */
  activities: any[] = [];

  /* ---------- QUICK ACCESS ---------- */
  quickAccess = [
    { id: 1, title: 'Java Basics', date: 'Active · Today' },
    { id: 2, title: 'Angular Fundamentals', date: 'Draft · Yesterday' },
    { id: 3, title: 'Database Assessment', date: 'Closed · 2 days ago' }
  ];

  /* ---------- CHART ---------- */
  chartData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Exam Attempts',
        data: [120, 190, 300, 250, 220, 340, 410],
        fill: false,
        tension: 0.4,
        borderColor: '#3b82f6'
      }
    ]
  };

  chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true
      }
    }
  };

  /* ---------- LIFECYCLE ---------- */
  ngOnInit(): void {
    this.loadDashboardData();
  }

  /* ---------- DATA LOADING ---------- */
  loadDashboardData(): void {
    this.loading = true;
    this.error = false;

    this.dashboardService.getStats().subscribe({
      next: (data) => {
        this.stats = [
          { title: 'Total Users', value: data.totalUsers, icon: 'pi pi-users', color: 'bg-blue' },
          { title: 'Total Exams', value: data.totalExams, icon: 'pi pi-file', color: 'bg-green' },
          { title: 'Active Exams', value: data.activeExams, icon: 'pi pi-check-circle', color: 'bg-orange' },
          { title: 'Total Attempts', value: data.totalAttempts, icon: 'pi pi-chart-line', color: 'bg-purple' }
        ];
      },
      error: () => {
        this.error = true;
      }
    });

    this.dashboardService.getRecentActivity().subscribe({
      next: (res) => {
        this.activities = res;
        this.loading = false;
      },
      error: () => {
        this.error = true;
        this.loading = false;
      }
    });
  }

  /* ---------- ACTIONS ---------- */
  viewExam(exam: any): void {
    this.router.navigate(['/admin/exams'], {
      queryParams: {
        examId: exam.id,
        source: 'dashboard'
      }
    });
  }
}
