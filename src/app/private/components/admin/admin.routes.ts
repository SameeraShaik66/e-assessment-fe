import { Routes } from '@angular/router';
import { AdminComponent } from './admin.component';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    component: AdminComponent, // ADMIN LAYOUT
    children: [

      // DASHBOARD
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./pages/dashboard/dashboard.component')
            .then(m => m.AdminDashboardComponent)
      },

      // EXAMS LIST
      {
        path: 'exams',
        loadComponent: () =>
          import('./pages/exams/exams.component')
            .then(m => m.AdminExamsComponent)
      },

      // STUDENTS
      {
        path: 'students',
        loadComponent: () =>
          import('./pages/students/students.component')
            .then(m => m.AdminStudentsComponent)
      },

      // LEADERBOARD
      {
        path: 'leaderboard',
        loadComponent: () =>
          import('./pages/leaderboard/leaderboard.component')
            .then(m => m.LeaderboardComponent)
      },

      // SETTINGS
      {
        path: 'settings',
        loadComponent: () =>
          import('./pages/settings/settings.component')
            .then(m => m.AdminSettingsComponent)
      },

      // ===== QUIZ CREATION FLOW =====

      {
        path: 'exams/create',
        loadComponent: () =>
          import('../quiz-create/quiz-create.component')
            .then(m => m.QuizCreateComponent)
      },
      {
        path: 'exams/edit/:id',
        loadComponent: () =>
          import('../quiz-create/quiz-create.component')
            .then(m => m.QuizCreateComponent)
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
      },
      {
        path: 'exam-config',
        loadComponent: () =>
          import('../exam-configuration/exam-configuration.component')
            .then(m => m.ExamConfigurationComponent)
      },
      {
        path: 'publish',
        loadComponent: () =>
          import('../publish-exam/publish-exam.component')
            .then(m => m.PublishExamComponent)
      },
      {
        path: 'exam-preview',
        loadComponent: () =>
          import('./exam-preview/exam-preview')
            .then(m => m.ExamPreview)
      },

      // DEFAULT
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      }
    ]
  }
];
