import { Component, inject, OnInit } from '@angular/core';
import { DashboardService } from '../../services/dashboard.service';
import { DashboardBottom } from './dashboard-bottom/dashboard-bottom';
import { DashboardTop } from './dashboard-top/dashboard-top';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [DashboardTop, DashboardBottom],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.scss']
})
export class Dashboard implements OnInit {

  private dashboardService = inject(DashboardService);

  ngOnInit(): void {
    this.dashboardService.loadDashboard();
  }
}
