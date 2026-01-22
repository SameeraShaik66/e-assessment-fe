import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

import { Menubar } from 'primeng/menubar';
import { ButtonModule } from 'primeng/button';
import { MenuItem } from 'primeng/api';

import { AuthService } from '../../services/auth.services';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule, Menubar, ButtonModule],
  templateUrl: './header.html',
  styleUrl: './header.scss'
})
export class Header {

  showHeader = true;
  isLoggedIn = false;

  items: MenuItem[] = [
    {
      label: 'Home',
      icon: 'pi pi-home',
      command: () => this.router.navigate(['/'])
    },
    
  ];

  constructor(private auth: AuthService, private router: Router) {

    constructor(private auth: AuthService, private router: Router) {

    // Header visibility logic
    //this.showHeader = !this.router.url.startsWith('/admin');

   this.router.events
  .pipe(filter(event => event instanceof NavigationEnd))
  .subscribe((event: NavigationEnd) => {
    const url = event.urlAfterRedirects;

    this.showHeader =
      !url.startsWith('/admin') &&
      !url.startsWith('/private/start-assessment') &&
      !url.startsWith('/private/attempt-assessment') &&
      !url.startsWith('/private/end-assessment');
  });

    // Auth state update
    this.isLoggedIn = this.auth.isAuthenticated();
  }

  logout() {
    this.auth.logout().subscribe();
  }
}
