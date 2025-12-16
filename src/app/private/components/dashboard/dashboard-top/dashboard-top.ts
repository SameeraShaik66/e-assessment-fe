import { Component } from '@angular/core';
import { CardModule } from 'primeng/card';
import { ProgressBarModule } from 'primeng/progressbar';
import {Router} from '@angular/router';

@Component({
  selector: 'app-dashboard-top',
  standalone: true,
  imports: [CardModule, ProgressBarModule],
  templateUrl: './dashboard-top.html',
  styleUrls: ['./dashboard-top.scss'],
})
export class DashboardTop {
  userName = 'Ananya';
  totalAttempts = 12;
  bestPerformance= 95;
  profilePercent = 75;

  constructor(private router: Router) {}

  goProfile() {
    this.router.navigate(['/profile']);
  }
 }

