import { Component, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../../core/services/auth.services'; 

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './sidebar.html',
  styleUrls: ['./sidebar.scss']
})
export class SidebarComponent implements OnInit {
  userName: string = '';
  userEmail: string = '';
  constructor(private router: Router, private auth: AuthService) {}

  ngOnInit() {
    if (!this.auth.isAuthenticated()) {
      this.router.navigate(['/login']);
    }

    const user = this.auth.getLoggedInUserDetails();
    if (user) {
      this.userName = user.fullName || user.name || '';
      this.userEmail = user.email || '';
    }
  }

  logout() {
  this.auth.logout().subscribe();
}
}
