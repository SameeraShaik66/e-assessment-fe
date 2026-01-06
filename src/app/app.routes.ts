import { Routes } from '@angular/router';
import { Home } from './private/components/home/home';

import { Login } from './core/components/auth/login/login';
import { Signup } from './core/components/auth/signup/signup';
import { ForgotPassword } from './core/components/auth/forgot-password/forgot-password';
import { VerifyOtp } from './core/components/auth/verify-otp/verify-otp';
import { ResetPassword } from './core/components/auth/reset-password/reset-password';
import { SidebarComponent } from '@private/components/sidebar/sidebar';
import { Dashboard } from '@private/components/dashboard/dashboard';
import { adminGuard } from './shared/guards/admin.guard';
import { AllExams } from '@private/components/all-exams/all-exams';
import { ExamSettingsComponent } from '@private/components/exam-settings/exam-settings.component';
import { StartAssessment } from '@private/components/start-assessment/start-assessment';
import { EndAssessment } from '@private/components/end-assessment/end-assessment';
import { AttemptAssessment } from '@private/components/attempt-assessment/attempt-assessment';
import { ProfileComponent } from '@private/components/profile/profile';
import { StudentProfileComponent } from '@private/components/student-profile/student-profile';
import { MyResultsComponent } from '@private/components/my-results/my-results.component';
import { HelpSupportComponent } from '@private/components/help-support/help-support';
export const routes: Routes = [

  /* ---------- PUBLIC ---------- */
  { path: '', pathMatch: 'full', redirectTo: 'home' },
  { path: 'home', component: Home },
  {
    path: '',
    component: Home
  },
  {
    path: 'login',
    component: Login
  },
  {
  path: 'forgot-password',
  component: ForgotPassword
},
 { path: 'verify-otp', component: VerifyOtp },
  { path: 'reset-password', component: ResetPassword },
  {
    path: 'signup',
    component: Signup
  },

  { path: 'login', component: Login },
  { path: 'signup', component: Signup },
  { path: 'forgot-password', component: ForgotPassword },
  { path: 'verify-otp', component: VerifyOtp },
  { path: 'reset-password', component: ResetPassword },

  /* ---------- ADMIN ---------- */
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
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: Dashboard },
      { path: 'exams', component: AllExams },
      { path: 'my-results', component: MyResultsComponent },
      { path: 'profile', component: StudentProfileComponent },        
      { path: 'help-support', component: HelpSupportComponent },
      { path: 'start-assessment', component: StartAssessment },
      { path: 'attempt-assessment', component: AttemptAssessment },
      { path: 'end-assessment', component: EndAssessment },
      { path: 'exam-settings', component: ExamSettingsComponent }
    ]
  },

  /* ---------- FALLBACK ---------- */
  { path: '**', redirectTo: 'home' }
];
