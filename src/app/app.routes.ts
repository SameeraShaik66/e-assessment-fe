import { Routes } from '@angular/router';
 
/* PUBLIC COMPONENTS */
import { Home } from './private/components/home/home';
import { Login } from './core/components/auth/login/login';
import { Signup } from './core/components/auth/signup/signup';
import { ForgotPassword } from './core/components/auth/forgot-password/forgot-password';
import { VerifyOtp } from './core/components/auth/verify-otp/verify-otp';
import { ResetPassword } from './core/components/auth/reset-password/reset-password';
 
/* PRIVATE COMPONENTS (NO SIDEBAR) */
import { StartAssessment } from '@private/components/start-assessment/start-assessment';
import { AttemptAssessment } from '@private/components/attempt-assessment/attempt-assessment';
import { EndAssessment } from '@private/components/end-assessment/end-assessment';
 
/* PRIVATE COMPONENTS (WITH SIDEBAR) */
import { SidebarComponent } from '@private/components/sidebar/sidebar';
import { Dashboard } from '@private/components/dashboard/dashboard';
import { AllExams } from '@private/components/all-exams/all-exams';
import { ExamSettingsComponent } from '@private/components/exam-settings/exam-settings.component';
import { StudentProfileComponent } from '@private/components/student-profile/student-profile';
import { MyResultsComponent } from '@private/components/my-results/my-results.component';
import { HelpSupportComponent } from '@private/components/help-support/help-support';
import { QuizCreateComponent } from '@private/components/quiz-create/quiz-create.component';
import { ExamConfigurationComponent } from '@private/components/exam-configuration/exam-configuration.component';
import { PublishExamComponent } from '@private/components/publish-exam/publish-exam.component';

 
/* GUARDS */
import { adminGuard } from './shared/guards/admin.guard';
import { authGuard } from './core/guards/auth.guard';
 
export const routes: Routes = [
 
  /* -------- PUBLIC ROUTES -------- */
  { path: '', pathMatch: 'full', redirectTo: 'home' },
  { path: 'home', component: Home },
 
  { path: 'login', component: Login },
  { path: 'signup', component: Signup },
  { path: 'forgot-password', component: ForgotPassword },
  { path: 'verify-otp', component: VerifyOtp },
  { path: 'reset-password', component: ResetPassword },

  /* -------- PUBLIC ASSESSMENT (NO SIDEBAR) -------- */
  { path: 'private/start-assessment', component: StartAssessment },
  { path: 'private/start-assessment/:id', component: StartAssessment },
  { path: 'private/attempt-assessment', component: AttemptAssessment },
  { path: 'private/attempt-assessment/:id', component: AttemptAssessment },
  { path: 'private/end-assessment', component: EndAssessment },

  /* -------- ADMIN ROUTES -------- */
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadChildren: () =>
      import('./private/components/admin/admin.routes')
        .then(m => m.ADMIN_ROUTES)
  },
 
  /* -------- PROTECTED ROUTES (WITH SIDEBAR) -------- */
  {
    path: 'private',
    component: SidebarComponent,
    canActivate: [authGuard],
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
        path: 'start-assessment/:id',
        component: StartAssessment
      },
      {
        path: 'attempt-assessment/:id',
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
        path: 'profile',
        component: StudentProfileComponent
      },
      {
        path: 'help-support',
        component: HelpSupportComponent
      },
      {
        path: 'dashboard',
        component: Dashboard
      }
    ]
  },
 
  /* -------- FALLBACK -------- */
  { path: '**', redirectTo: 'home' }
];
 
 