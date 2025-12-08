import { Routes } from '@angular/router';

import { Home } from './private/components/home/home';
import { StartAssessment } from './private/components/start-assessment/start-assessment';
import { AttemptAssessment } from './private/components/attempt-assessment/attempt-assessment';
import { EndAssessment } from './private/components/end-assessment/end-assessment';

export const routes: Routes = [

  {
    path: '',
    component: Home
  },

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
      }
    ]
  },

  {
    path: '**',
    redirectTo: '',
    pathMatch: 'full'
  }
];
