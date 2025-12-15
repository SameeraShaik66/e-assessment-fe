import { Routes } from '@angular/router';
import { MyResultsComponent } from './private/components/my-results/my-results.component';
import { Home } from './private/components/home/home';
import { StartAssessment } from './private/components/start-assessment/start-assessment';
import { AttemptAssessment } from './private/components/attempt-assessment/attempt-assessment';
import { EndAssessment } from './private/components/end-assessment/end-assessment';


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
         path: 'my-results',
         component: MyResultsComponent 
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
      }
     
    ]
  },
  
  // Fallback
  {
    path: '**',
    redirectTo: ''
  }
];
