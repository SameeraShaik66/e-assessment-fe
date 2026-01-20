import { Component, computed, inject, OnInit } from '@angular/core';
import { DashboardService } from '../../../services/dashboard.service';
import { CardModule } from 'primeng/card';

@Component({
  selector: 'app-dashboard-top',
  standalone: true,
  imports: [CardModule],
  templateUrl: './dashboard-top.html',
  styleUrls: ['./dashboard-top.scss'],
})
export class DashboardTop implements OnInit {

  private dashboardService = inject(DashboardService);
  private dashboard = this.dashboardService.dashboardSignal;

  // USER NAME (FROM LOCAL STORAGE)
  userName = '';

  ngOnInit(): void {
    this.loadUserFromLocalStorage();
  }

  private loadUserFromLocalStorage(): void {
    try {
      const userRaw = localStorage.getItem('user');
      if (!userRaw) {
        this.userName = 'User';
        return;
      }

      const user = JSON.parse(userRaw);

      // match backend auth response structure
      this.userName = user.fullname || user.fullName || 'User';
    } catch (err) {
      console.error('Failed to read user from localStorage', err);
      this.userName = 'User';
    }
  }

  totalAttempts = computed(
    () => this.dashboard()?.stats.totalAttempts ?? 0
  );

  bestPerformance = computed(
    () => this.dashboard()?.stats.bestPerformance ?? '0%'
  );
}
