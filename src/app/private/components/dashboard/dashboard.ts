import { Component } from '@angular/core';
import { DashboardBottom } from './dashboard-bottom/dashboard-bottom';
import { DashboardTop } from './dashboard-top/dashboard-top';
import { CardModule } from 'primeng/card';
import { ProgressBarModule } from 'primeng/progressbar';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    DashboardTop,
    DashboardBottom,
    CardModule,
    ProgressBarModule
  ],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.scss']
})

export class Dashboard {

}
