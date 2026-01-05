import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { InputTextModule } from 'primeng/inputtext';
import { FormsModule } from '@angular/forms';

@Component({
  standalone: true,
  selector: 'app-admin-students',
  imports: [CommonModule, TableModule, TagModule, InputTextModule, FormsModule],
  templateUrl: './students.component.html',
  styleUrls: ['./students.component.scss']
})
export class AdminStudentsComponent {

  searchText = '';

  users = [
    { name: 'Ravi Kumar', email: 'ravi@gmail.com', role: 'Student', status: 'ACTIVE' },
    { name: 'Anjali Sharma', email: 'anjali@gmail.com', role: 'Student', status: 'ACTIVE' },
    { name: 'Suresh', email: 'suresh@gmail.com', role: 'Student', status: 'BLOCKED' },
    { name: 'Admin', email: 'admin@exam.com', role: 'Admin', status: 'ACTIVE' }
  ];

}
