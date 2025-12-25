import { Component } from '@angular/core';
import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AdminHeaderComponent } from './layout/header/admin-header.component';


@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, AdminHeaderComponent],
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent {

  adminName = 'Admin User';

  constructor(private router: Router) {}

  logout() {
    localStorage.clear();
    this.router.navigate(['/home']);
  }
}
