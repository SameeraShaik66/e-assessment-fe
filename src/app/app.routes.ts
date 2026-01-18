import { Routes } from '@angular/router';
import { MyResultsComponent } from './private/components/my-results/my-results.component';
import { Home } from './private/components/home/home';
import { StartAssessment } from './private/components/start-assessment/start-assessment';
import { AttemptAssessment } from './private/components/attempt-assessment/attempt-assessment';
import { EndAssessment } from './private/components/end-assessment/end-assessment';
import { Dashboard } from './private/components/dashboard/dashboard'; 
import { AllExams } from './private/components/all-exams/all-exams';
import { ExamSettingsComponent } from './private/components/exam-settings/exam-settings.component';
import { QuizCreateComponent } from './private/components/quiz-create/quiz-create.component';
import { ExamConfigurationComponent } from './private/components/exam-configuration/exam-configuration.component';
import { PublishExamComponent } from './private/components/publish-exam/publish-exam.component';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'home'
  },
  {
    path: 'home',
    component: Home
  },
  {
    path: 'private',
    children: [
      { 
        path: 'my-results',
        component: MyResultsComponent 
      },
      {
        path: 'exams',
        component: AllExams
      },
      {
        path: 'start-assessment',
        component: StartAssessment
      },
      {
        path: 'attempt-assessment',
        component: AttemptAssessment
      },
      {
        path: 'end-assessment',
        component: EndAssessment
      },
      {
        path: 'exam-settings',
        component: ExamSettingsComponent
      },
      {
        path: 'quiz-create',
        component: QuizCreateComponent
      },
      {
        path: 'exam-configuration',
        component: ExamConfigurationComponent
      },
      {
        path: 'publish',
        component: PublishExamComponent
      },
      {
        path: 'dashboard',
        component: Dashboard
      }
    ]
  },

  // Fallback
  {
    path: '**',
    redirectTo: '',
    pathMatch: 'full'
  }
];