import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
interface Exam {
  title: string;
  
  date?: string;
  time?: string;
  completedDate?: string;
}

@Component({
  selector: 'app-dashboard-bottom',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard-bottom.html',
  styleUrls: ['./dashboard-bottom.scss']
}) 
export class DashboardBottom {
  constructor(private router: Router) {}
  upcomingExams: Exam[] = [
    { title: 'Frontend Developer Assessment',date: 'Today', time: '4:00 PM' },
    { title: 'Data Structures & Algorithms Challenge', date: 'Tomorrow', time: '11:00 AM' },
    { title: 'UX/UI Design Principles Test', date: '25 Dec 2023', time: '2:00 PM' }
  ];

  recentExams: Exam[] = [
    { title: 'Backend Engineering Quiz', completedDate: '18 Dec 2023' },
    { title: 'Java Programming Fundamentals',completedDate: '15 Dec 2023' }
  ];

  startExam(exam: Exam) {
    console.log("Starting exam:", exam);
    this.router.navigate(['/exam/start', exam.title]);
  }

  viewDetails(exam: Exam) {
    console.log("Viewing details for:", exam);
    this.router.navigate(['/exam/details', exam.title]);
  }

  viewResults(exam: Exam) {
    console.log("Viewing results:", exam);
    this.router.navigate(['/exam/results', exam.title]);
  }
}

