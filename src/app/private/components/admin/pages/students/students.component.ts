import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { InputTextModule } from 'primeng/inputtext';
import { FormsModule } from '@angular/forms';
import { PaginatorModule } from 'primeng/paginator';
import { SelectModule } from 'primeng/select';
interface Student {
  id: number;
  name: string;
  email: string;
  registeredOn: string;
  status: 'ACTIVE' | 'FROZEN';
}

@Component({
  standalone: true,
  selector: 'app-admin-students',
  imports: [CommonModule, TableModule, TagModule, InputTextModule, FormsModule, PaginatorModule, SelectModule],
  templateUrl: './students.component.html',
  styleUrls: ['./students.component.scss']
})
export class AdminStudentsComponent {
  first: number = 0;
  rows: number = 5;

  searchText = '';

   // Filters
  accountStatusOptions = [
    { label: 'All', value: null },
    { label: 'Active', value: 'ACTIVE', icon: 'pi pi-check-circle'  },
    { label: 'Frozen', value: 'FROZEN', icon: 'pi pi-ban' }
  ];
  selectedAccountStatus: 'ACTIVE' | 'FROZEN' | null = null;

  examOptions = [
    { label: 'All', value: null },
  ];
  selectedExam: string | null = null;

  // Sample student data
  users: Student[] = [
    { id: 12345, name: 'Alex Johnson', email: 'alex.j@example.com', registeredOn: 'Oct 26, 2023', status: 'ACTIVE' },
    { id: 12346, name: 'Maria Garcia', email: 'maria.g@example.com', registeredOn: 'Oct 25, 2023', status: 'ACTIVE' },
    { id: 12347, name: 'Chen Wei', email: 'chen.w@example.com', registeredOn: 'Oct 25, 2023', status: 'FROZEN' },
    { id: 12348, name: 'Fatima Ahmed', email: 'fatima.a@example.com', registeredOn: 'Oct 24, 2023', status: 'ACTIVE' },
  ];

  get startRecord(): number {
    return this.filteredUsers.length === 0 ? 0 : this.first + 1;
  }
  get endRecord(): number {
    return Math.min(this.first + this.rows, this.filteredUsers.length);
  }

  // Filtered list for the table
  get filteredUsers(): Student[] {
    return this.users.filter(user => {
      const matchesSearch = this.searchText
        ? user.name.toLowerCase().includes(this.searchText.toLowerCase()) ||
          user.email.toLowerCase().includes(this.searchText.toLowerCase()) ||
          user.id.toString().includes(this.searchText)
        : true;

      const matchesStatus = this.selectedAccountStatus
        ? user.status === this.selectedAccountStatus
        : true;

      // Exam filter can be implemented if we add exam data to each student
      //const matchesExam = true;

      return matchesSearch && matchesStatus ;
    });
  }
/* -------------------- Pagination Logic -------------------- */
  get paginatedUsers(): Student[] {
    return this.filteredUsers.slice(this.first, this.first + this.rows);
  }

  onPageChange(event: any) {
    this.first = event.first;
    this.rows = event.rows;
  }

  resetPagination() {
    this.first = 0;
  }
  // Action handlers
  editStudent(student: Student) {
    console.log('Edit', student);
    // Implement edit logic
  }

  blockStudent(student: Student) {
    console.log('Block', student);
    student.status = 'FROZEN';
  }
  
  unblockStudent(student: Student) {
  console.log('Unblock', student);
  student.status = 'ACTIVE';
}
  resetStudent(student: Student) {
    console.log('Reset', student);
    // Implement reset password or data logic
  }
  /* -------------------- New Methods for Status Labels -------------------- */
  getAccountStatusLabel(status: 'ACTIVE' | 'FROZEN' | null): string {
    if (status === 'ACTIVE') return 'Active';
    if (status === 'FROZEN') return 'Frozen';
    return 'All';
  }

  getUserStatusLabel(status: 'ACTIVE' | 'FROZEN'): string {
    return status === 'ACTIVE' ? 'Active' : 'Frozen';
  }

  getUserStatusSeverity(status: 'ACTIVE' | 'FROZEN'): 'success' | 'warn' {
    return status === 'ACTIVE' ? 'success' : 'warn';
  }
  // Returns display label for selected exam filter
  getExamLabel(exam: string | null): string {
  return exam ? exam : 'All';
}
}
