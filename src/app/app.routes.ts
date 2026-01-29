import { Routes } from '@angular/router';

/* PUBLIC COMPONENTS */
import { Home } from './private/components/home/home';
import { Login } from './core/components/auth/login/login';
import { Signup } from './core/components/auth/signup/signup';
import { ForgotPassword } from './core/components/auth/forgot-password/forgot-password';
import { VerifyOtp } from './core/components/auth/verify-otp/verify-otp';
import { ResetPassword } from './core/components/auth/reset-password/reset-password';

/* PRIVATE COMPONENTS */
import { StartAssessment } from './private/components/start-assessment/start-assessment';
import { AttemptAssessment } from './private/components/attempt-assessment/attempt-assessment';
import { EndAssessment } from './private/components/end-assessment/end-assessment';
import { SidebarComponent } from './private/components/sidebar/sidebar';
import { Dashboard } from './private/components/dashboard/dashboard';
import { AllExams } from './private/components/all-exams/all-exams';
import { ExamSettingsComponent } from './private/components/exam-settings/exam-settings.component';
import { MyResultsComponent } from './private/components/my-results/my-results.component';

/* GUARDS */
import { adminGuard } from './shared/guards/admin.guard';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [

  { path: '', pathMatch: 'full', redirectTo: 'home' },
  { path: 'home', component: Home },

  { path: 'login', component: Login },
  { path: 'signup', component: Signup },
  { path: 'forgot-password', component: ForgotPassword },
  { path: 'verify-otp', component: VerifyOtp },
  { path: 'reset-password', component: ResetPassword },

  { path: 'private/start-assessment', component: StartAssessment },
  { path: 'private/attempt-assessment', component: AttemptAssessment },
  { path: 'private/end-assessment', component: EndAssessment },

  {
    path: 'admin',
    canActivate: [adminGuard],
    loadChildren: () =>
      import('./private/components/admin/admin.routes')
        .then(m => m.ADMIN_ROUTES)
  },

  {
    path: 'private',
    component: SidebarComponent,
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', component: Dashboard },
      { path: 'exams', component: AllExams },
      { path: 'my-results', component: MyResultsComponent },
      { path: 'exam-settings', component: ExamSettingsComponent },

      /* ✅ STANDALONE FLOW — MUST USE loadComponent */
      {
        path: 'quiz-create',
        loadComponent: () =>
          import('./private/components/quiz-create/quiz-create.component')
            .then(m => m.QuizCreateComponent)
      },
      {
        path: 'exam-configuration',
        loadComponent: () =>
          import('./private/components/exam-configuration/exam-configuration.component')
            .then(m => m.ExamConfigurationComponent)
      },
      {
        path: 'publish',
        loadComponent: () =>
          import('./private/components/publish-exam/publish-exam.component')
            .then(m => m.PublishExamComponent)
      },

      { path: 'start-assessment', component: StartAssessment },
      { path: 'attempt-assessment', component: AttemptAssessment },
      { path: 'end-assessment', component: EndAssessment }
    ]
  },

  { path: '**', redirectTo: 'home' }
];
