import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

import { Menubar } from 'primeng/menubar';
import { ButtonModule } from 'primeng/button';
import { MenuItem } from 'primeng/api';

import { AuthService } from '../../services/auth.services';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    CommonModule,
    Menubar,
    ButtonModule,
    RouterModule
  ],
  templateUrl: './header.html',
  styleUrl: './header.scss'
})
export class Header {

  isLoggedIn = false;
  items: MenuItem[] = [];

  constructor(
    private auth: AuthService,
    private router: Router
  ) {
    this.auth.authState$().subscribe(isAuth => {
      this.isLoggedIn = isAuth;
      this.buildMenu();
    });

    this.buildMenu(); // initial render
  }

  private buildMenu() {
    this.items = [
      {
        label: 'Home',
        icon: 'pi pi-home',
        command: () => this.router.navigate(['/home'])
      },
      this.isLoggedIn
        ? {
            label: 'Assessments',
            icon: 'pi pi-clipboard',
            items: [
              {
                label: 'Start Assessment',
                command: () => this.router.navigate(['/private/start-assessment'])
              },
              {
                label: 'Attempt Assessment',
                command: () => this.router.navigate(['/private/attempt-assessment'])
              },
              {
                label: 'End Assessment',
                command: () => this.router.navigate(['/private/end-assessment'])
              }
            ]
          }
        : {
            label: 'Assessments',
            icon: 'pi pi-clipboard',
            command: () => this.router.navigate(['/login'])
          }
    ];
  }

  logout() {
    this.auth.logout().subscribe();
  }
}
