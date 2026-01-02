import { Component } from '@angular/core';
import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AdminHeaderComponent } from './layout/header/admin-header.component';
import { AuthService } from '../../../shared/services/auth.service';


@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, AdminHeaderComponent],
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.scss']
})
export class AdminComponent {

  adminName = 'Admin User';

  constructor(
  private authService: AuthService,
  private router: Router
) {}

logout(): void {
  this.authService.logout();
  this.router.navigate(['/login']);
}
}
