import { Routes } from '@angular/router';
import { Home } from './private/components/home/home';
import { StartAssessment } from './private/components/start-assessment/start-assessment';
import { AttemptAssessment } from './private/components/attempt-assessment/attempt-assessment';
import { EndAssessment } from './private/components/end-assessment/end-assessment';
import { Dashboard } from './private/components/dashboard/dashboard';
import { AllExams } from './private/components/all-exams/all-exams';
import { MyResultsComponent } from './private/components/my-results/my-results.component';
import { SidebarComponent } from './private/components/sidebar/sidebar';
import { ProfileComponent } from './private/components/profile/profile';
import { HelpSupportComponent } from './private/components/help-support/help-support';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'home' },
  { path: 'home', component: Home },

  // Private pages without sidebar
  { path: 'private/start-assessment', component: StartAssessment },
  { path: 'private/attempt-assessment', component: AttemptAssessment },
  { path: 'private/end-assessment', component: EndAssessment },

  // Private pages WITH sidebar
  {
    path: 'private',
    component: SidebarComponent, // sidebar wrapper
    children: [
       { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: Dashboard },
      { path: 'all-exams', component: AllExams },
      { path: 'my-results', component: MyResultsComponent },
      { path: 'profile', component: ProfileComponent },
      { path: 'help-support', component: HelpSupportComponent }
    ]
  },

  // Fallback
  { path: '**', redirectTo: '', pathMatch: 'full' }
];
