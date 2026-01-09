import { ChangeDetectionStrategy, Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd, RouterModule } from '@angular/router';
import { filter } from 'rxjs/operators';

import { BadgeModule } from 'primeng/badge';
import { AvatarModule } from 'primeng/avatar';
import { InputTextModule } from 'primeng/inputtext';
import { Ripple } from 'primeng/ripple';
import { MenuItem } from 'primeng/api';
import { Menubar } from 'primeng/menubar';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    CommonModule,
    Menubar,
    BadgeModule,
    AvatarModule,
    InputTextModule,
    Ripple,
    ButtonModule,
    RouterModule
  ],
  templateUrl: './header.html',
  styleUrl: './header.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Header {

  private readonly router = inject(Router);

  /** Controls visibility of GLOBAL header */
  showHeader = true;

  /** Menu items */
  protected readonly items = signal<MenuItem[]>([
    {
      label: 'Home',
      icon: 'pi pi-home',
      command: () => this.router.navigate(['/'])
    },
    {
      label: 'Assessments',
      icon: 'pi pi-clipboard',
      badge: '3',
      items: [
        {
          label: 'Start Assessment',
          icon: 'pi pi-play',
          command: () => this.router.navigate(['/private/start-assessment'])
        },
        {
          label: 'Attempt Assessment',
          icon: 'pi pi-pencil',
          command: () => this.router.navigate(['/private/attempt-assessment'])
        },
        { separator: true },
        {
          label: 'End Assessment',
          icon: 'pi pi-check',
          command: () => this.router.navigate(['/private/end-assessment'])
        }
      ]
    }
  ]);

  constructor() {
    // Initial load
    this.showHeader = !this.router.url.startsWith('/admin');

    // Update on navigation
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.showHeader = !event.urlAfterRedirects.startsWith('/admin');
      });
  }
}
