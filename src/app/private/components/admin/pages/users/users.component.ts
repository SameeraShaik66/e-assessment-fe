import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { InputTextModule } from 'primeng/inputtext';
import { FormsModule } from '@angular/forms';

@Component({
  standalone: true,
  selector: 'app-admin-users',
  imports: [CommonModule, TableModule, TagModule, InputTextModule, FormsModule],
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.scss']
})
export class AdminUsersComponent {

  searchText = '';

  users = [
    { name: 'Ravi Kumar', email: 'ravi@gmail.com', role: 'Student', status: 'ACTIVE' },
    { name: 'Anjali Sharma', email: 'anjali@gmail.com', role: 'Student', status: 'ACTIVE' },
    { name: 'Suresh', email: 'suresh@gmail.com', role: 'Student', status: 'BLOCKED' },
    { name: 'Admin', email: 'admin@exam.com', role: 'Admin', status: 'ACTIVE' }
  ];

}
