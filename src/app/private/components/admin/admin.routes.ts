import { Routes } from '@angular/router';
import { AdminComponent } from './admin.component';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    component: AdminComponent,
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/dashboard/dashboard.component')
            .then(m => m.AdminDashboardComponent)
      },
      {
        path: 'students',
        loadComponent: () =>
          import('./pages/students/students.component')
            .then(m => m. AdminStudentsComponent)
      },
      {
        path: 'exams',
        loadComponent: () =>
          import('./pages/exams/exams.component')
            .then(m => m.AdminExamsComponent)
      },
      {
  path: 'profile',
  loadComponent: () =>
    import('./pages/profile/profile.component')
      .then(m => m.AdminProfileComponent)
},

      {
        path: 'settings',
        loadComponent: () =>
          import('./pages/settings/settings.component')
            .then(m => m.AdminSettingsComponent)
      },

      {
        path: 'leaderboard',
        loadComponent: () =>
          import('./pages/leaderboard/leaderboard.component')
            .then(m => m.LeaderboardComponent)
      }
    ]
  },
  {
        path: 'sections-setup',
        loadComponent: () =>
          import('./sections-setup/sections-setup')
            .then(m => m.SectionsSetup)
      },
     {
    path: 'add-question',
        loadComponent: () =>
          import('./add-question/add-question')
            .then(m => m.AddQuestion)
   }
];