import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-publish-exam',
  templateUrl: './publish-exam.component.html',
  styleUrls: ['./publish-exam.component.scss']
})
export class PublishExamComponent {

  constructor(private router: Router) {}

  navigateTo(path: string) {
    this.router.navigateByUrl(path);
  }

  onEditDetails() {
    this.router.navigate(['/private/quiz-create']);
  }

  goPrevious() {
    this.router.navigate(['/private/exam-configuration']);
  }

  onPublish() {
    console.log('Publish clicked');
  }
}