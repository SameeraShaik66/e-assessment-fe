import { Component } from '@angular/core';
import { DashboardBottom } from './dashboard-bottom/dashboard-bottom';

@Component({
  selector: 'app-dashboard',
  imports: [DashboardBottom],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.scss']
})
export class Dashboard {

}
