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
  hideHeader = false;

  constructor(
    private auth: AuthService,
    private router: Router
  ) {
    this.auth.authState$().subscribe(isAuth => {
      this.isLoggedIn = isAuth;
      this.buildMenu();
    });

    this.router.events.subscribe(() => {
      this.checkRoute();
    });

    this.buildMenu();
    this.checkRoute();
  }

  private checkRoute() {
    const url = this.router.url;
    this.hideHeader =
      url.startsWith('/private/start-assessment') ||
      url.startsWith('/private/attempt-assessment') ||
      url.startsWith('/private/end-assessment');
  }

  private buildMenu() {
    this.items = [
      {
        label: 'Home',
        icon: 'pi pi-home',
        command: () => this.router.navigate(['/home'])
      }    
    ];
  }

  logout() {
    this.auth.logout().subscribe();
  }
}
