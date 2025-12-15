import { Routes } from '@angular/router';
import { Home } from './private/components/home/home';
import { StartAssessment } from './private/components/start-assessment/start-assessment';
import { AttemptAssessment } from './private/components/attempt-assessment/attempt-assessment';
import { EndAssessment } from './private/components/end-assessment/end-assessment';
import { Dashboard } from './private/components/dashboard/dashboard'; 

export const routes: Routes = [
  // Public Routes
  {
    path: '',
    component: Home
  },
  
  // Private Routes (Protected/Authenticated)
  {
    path: 'private',
    children: [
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
        path: "dashboard",
        component: Dashboard
      }
    ]
  },
  
  // Fallback
  {
    path: '**',
    redirectTo: ''
  }
];
