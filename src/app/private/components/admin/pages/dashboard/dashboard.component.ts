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

  /* ---------- STATS (DEFAULT = 0) ---------- */
  stats = [
    { title: 'Total Students Registered', value: 0 },
    { title: 'Active Exams', value: 0 },
    { title: 'Total Submissions', value: 0 },
    { title: 'Pending Reviews', value: 0 }
  ];

  /* ---------- STUDENT REGISTRATIONS METRIC ---------- */
  registrationsCount = 0;
  registrationsGrowth = 0;

  /* ---------- RECENT ACTIVITY ---------- */
  activities: any[] = [];

  /* ---------- QUICK ACCESS ---------- */
  quickAccess: any[] = [];

  /* ---------- AREA CHART (Student Registrations) ---------- */
  chartData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        data: [120, 190, 160, 210, 140, 260, 200],
        fill: true,
        tension: 0.45,
        borderColor: '#2563eb',
        backgroundColor: 'rgba(37, 99, 235, 0.12)',
        pointRadius: 0
      }
    ]
  };

  chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      x: { display: false },
      y: { display: false }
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
          { title: 'Total Students Registered', value: data?.totalUsers ?? 0 },
          { title: 'Active Exams', value: data?.activeExams ?? 0 },
          { title: 'Total Submissions', value: data?.totalAttempts ?? 0 },
          { title: 'Pending Reviews', value: data?.pendingReviews ?? 0 }
        ];

        // Student Registrations Card
        this.registrationsCount = data?.totalUsers ?? 0;
        this.registrationsGrowth = data?.registrationsGrowth ?? 15.3;
      },
      error: () => {
        this.error = true;
      }
    });

    this.dashboardService.getRecentActivity().subscribe({
      next: (res) => {
        this.activities = res ?? [];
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
