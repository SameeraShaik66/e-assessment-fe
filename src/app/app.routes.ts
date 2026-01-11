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
<<<<<<< Updated upstream
import { AllExams } from '@private/components/all-exams/all-exams';
import { ExamSettingsComponent } from '@private/components/exam-settings/exam-settings.component';
import { StartAssessment } from '@private/components/start-assessment/start-assessment';
import { EndAssessment } from '@private/components/end-assessment/end-assessment';
import { AttemptAssessment } from '@private/components/attempt-assessment/attempt-assessment';
import { ProfileComponent } from '@private/components/profile/profile';
import { StudentProfileComponent } from '@private/components/student-profile/student-profile';
import { MyResultsComponent } from '@private/components/my-results/my-results.component';
import { HelpSupportComponent } from '@private/components/help-support/help-support';
=======
import { authGuard } from './core/guards/auth.guard';

>>>>>>> Stashed changes
export const routes: Routes = [

  { path: '', pathMatch: 'full', redirectTo: 'home' },
  { path: 'home', component: Home },
<<<<<<< Updated upstream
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
=======

  { path: 'private/start-assessment', component: StartAssessment },
  { path: 'private/attempt-assessment', component: AttemptAssessment },
  { path: 'private/end-assessment', component: EndAssessment },

  { path: 'login', component: Login },
  { path: 'forgot-password', component: ForgotPassword },
  { path: 'verify-otp', component: VerifyOtp },
>>>>>>> Stashed changes
  { path: 'reset-password', component: ResetPassword },

<<<<<<< Updated upstream
  { path: 'login', component: Login },
  { path: 'signup', component: Signup },
  { path: 'forgot-password', component: ForgotPassword },
  { path: 'verify-otp', component: VerifyOtp },
  { path: 'reset-password', component: ResetPassword },
=======
  { path: 'signup', component: Signup },
>>>>>>> Stashed changes

  /* ADMIN */
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadChildren: () =>
      import('./private/components/admin/admin.routes')
        .then(m => m.ADMIN_ROUTES)
  },

  /* PRIVATE LOGGED-IN ROUTES - PROTECTED */
  {
    path: 'private',
    component: SidebarComponent,
    canActivate: [authGuard],     
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: Dashboard },
      { path: 'exams', component: AllExams },
      { path: 'my-results', component: MyResultsComponent },
<<<<<<< Updated upstream
      { path: 'profile', component: StudentProfileComponent },        
=======
      { path: 'profile', component: ProfileComponent },
>>>>>>> Stashed changes
      { path: 'help-support', component: HelpSupportComponent },
      { path: 'start-assessment', component: StartAssessment },
      { path: 'attempt-assessment', component: AttemptAssessment },
      { path: 'end-assessment', component: EndAssessment },
      { path: 'exam-settings', component: ExamSettingsComponent }
    ]
  },

  { path: '**', redirectTo: 'home' }
];
