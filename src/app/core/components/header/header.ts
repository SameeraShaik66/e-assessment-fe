import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { BadgeModule } from 'primeng/badge';
import { AvatarModule } from 'primeng/avatar';
import { InputTextModule } from 'primeng/inputtext';
import { Ripple } from 'primeng/ripple';
import { MenuItem } from 'primeng/api';
import { Menubar } from 'primeng/menubar';
import { ButtonModule } from 'primeng/button';
import { Router } from '@angular/router';
import { inject } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-header',
  imports: [Menubar, BadgeModule, AvatarModule, InputTextModule, Ripple, ButtonModule,RouterModule],
  templateUrl: './header.html',
  styleUrl: './header.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Header {
  private readonly router = inject(Router);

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
        {
          separator: true,
        },
        {
          label: 'End Assessment',
          icon: 'pi pi-check',
          command: () => this.router.navigate(['/private/end-assessment'])
        },
      ],
    },
  ]);
}
