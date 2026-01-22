import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ChartModule } from 'primeng/chart';
import { ButtonModule } from 'primeng/button';
import { Router } from '@angular/router';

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
export class AdminDashboardComponent {

  constructor(private router: Router) {}

  /* =======================
     STATS
  ======================= */
  stats = [
    { title: 'Total Students Registered', value: 1250 },
    { title: 'Active Exams', value: 8 },
    { title: 'Total Submissions', value: 4320 },
    { title: 'Pending Reviews', value: 150 }
  ];

  registrationsGrowth = 15.3;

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
  chartData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        data: [30, 55, 40, 75, 45, 90, 65],
        fill: true,
        tension: 0.55,
        borderWidth: 3,
        borderColor: '#2563eb',
        backgroundColor: (ctx: any) => {
          const chart = ctx.chart;
          const { ctx: c, chartArea } = chart;
          if (!chartArea) return null;

          const gradient = c.createLinearGradient(
            0,
            chartArea.top,
            0,
            chartArea.bottom
          );
          gradient.addColorStop(0, 'rgba(37,99,235,0.25)');
          gradient.addColorStop(1, 'rgba(37,99,235,0)');
          return gradient;
        },
        pointRadius: 0
      }
    ]
  };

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

  /* =======================
     ACTIONS
  ======================= */
  viewExam(exam: any): void {
    this.router.navigate(['/admin/exams'], {
      queryParams: { examId: exam.id }
    });
  }
}