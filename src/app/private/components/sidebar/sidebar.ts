import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../../core/services/auth.services';
import { ToastService } from '../../../core/services/toast.service';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
 
@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet,CommonModule],
  templateUrl: './sidebar.html',
  styleUrls: ['./sidebar.scss']
})
export class SidebarComponent implements OnInit {
  userName: string = '';
  userEmail: string = '';
 
  constructor(private auth: AuthService, private toast: ToastService) {}
 
  ngOnInit(): void {
    const user = this.auth.getLoggedInUserDetails();
    if (user) {
      this.userName = user.fullname || 'User';
      this.userEmail = user.email;
    } else {
      this.userName = 'User';
      this.userEmail = 'user@example.com';
    }
  }
 
  logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    this.auth.logout().subscribe();
    this.toast.success('Logged out successfully');
  }
}