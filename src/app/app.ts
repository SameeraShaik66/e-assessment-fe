import { Component, OnInit } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { Header } from '@core/components/header/header';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { filter } from 'rxjs/operators';
import { CommonModule } from '@angular/common';

import { AuthService } from '@core/services/auth.services';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, Header, ToastModule, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  providers: [MessageService],
})
export class AppComponent implements OnInit {

  title = 'e-assessment-fe';
  showHeader = true;

  constructor(
    private router: Router,
    private auth: AuthService
  ) {}

  ngOnInit(): void {

    /* ✅ 1. Refresh token on app startup (SILENT) */
    this.auth.initializeAuth()?.subscribe({
      error: () => {
        this.auth.clearAuth();
      }
    });

    /* ✅ 2. Existing header visibility logic */
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.showHeader = !event.urlAfterRedirects.startsWith('/admin');
      });
  }
}
