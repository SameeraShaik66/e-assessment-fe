import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ChartModule } from 'primeng/chart';
import { ButtonModule } from 'primeng/button';
import { Router } from '@angular/router';
import { AdminDashboard, DailyRegistration } from '../../models/admin-dashboard.model';
import { AdminDashboardService } from '../../services/admin-dashboard.service';

@Component({
  standalone: true,
  selector: 'app-admin-dashboard',
  imports: [
    CommonModule,
    CardModule,
    TableModule,
    ChartModule,
    ButtonModule
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class AdminDashboardComponent implements OnInit {

  constructor(private router: Router, private dashboardService: AdminDashboardService) {}

  /* =======================
     STATS
  ======================= */
  stats: any[] = [];
  dashboard!: AdminDashboard;
  registrationsGrowth = 15.3;
  chartData!: any;

  /* =======================
     QUICK ACCESS (EXACT 4)
  ======================= */
  quickAccess = [
    { id: 1, title: 'Backend Engineer Intern', date: 'Active until: 2023-10-25' },
    { id: 2, title: 'UI/UX Designer', date: 'Active until: 2023-10-22' },
    { id: 3, title: 'Data Scientist (Full-Time)', date: 'Active until: 2023-11-05' },
    { id: 4, title: 'DevOps Engineer', date: 'Active until: 2023-11-10' }
  ];

  /* =======================
     RECENT ACTIVITY
  ======================= */
  activities = [
    {
      time: '2023-10-27 10:45 AM',
      user: 'Jane Doe',
      action: 'Created a new exam: Frontend Developer'
    },
    {
      time: '2023-10-27 09:30 AM',
      user: 'John Smith',
      action: 'Reviewed submissions'
    },
    {
      time: '2023-10-26 06:15 PM',
      user: 'Admin',
      action: 'Updated exam settings'
    }
  ];

  /* =======================
     CHART (MATCH IMAGE)
  ======================= */

  chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { enabled: false }
    },
    scales: {
      x: { display: false },
      y: { display: false }
    }
  };

   ngOnInit(): void {
      this.loadDashboard();
    }

  /* =======================
     ACTIONS
  ======================= */
  viewExam(exam: any): void {
    this.router.navigate(['/admin/exams'], {
      queryParams: { examId: exam.id }
    });
  }

  loadDashboard(): void {
    this.dashboardService.getStats().subscribe({
      next: (data) => {
        this.dashboard = data;
        this.mapStats(data);
        this.mapChartData(data.dailyRegistrations);
        this.registrationsGrowth = data.registrationsGrowth || 0;
      },
      error: (err) => {
        console.error('Dashboard load failed', err);
      }
    });
  }

  mapStats(data: AdminDashboard): void {
    this.stats = [
      { title: 'Total Students Registered', value: data.totalRegistration },
      { title: 'Active Exams', value: data.activeExams },
      { title: 'Total Submissions', value: data.totalSubmissions },
      { title: 'Pending Reviews', value: data.pendingReviews }
    ];
  }
  
  mapChartData(registrations: DailyRegistration[]): void {
    this.chartData = {
      labels: registrations.map(r => {
        const d = new Date(r.date);
        return `${d.getDate()}/${d.getMonth() + 1}`;
      }),
      datasets: [
        {
          data: registrations.map(r => r.count),
          fill: true,
          tension: 0.55,
          borderWidth: 3,
          borderColor: '#2563eb',
          backgroundColor: 'rgba(37,99,235,0.2)',
          pointRadius: registrations.length === 1 ? 4 : 0,
          pointHoverRadius: 6
        }
      ]
    };
  }
}