import { Routes } from '@angular/router';
import { Home } from './private/components/home/home';

import { Login } from './core/components/auth/login/login';
import { Signup } from './core/components/auth/signup/signup';
import { ForgotPassword } from './core/components/auth/forgot-password/forgot-password';
import { VerifyOtp } from './core/components/auth/verify-otp/verify-otp';
import { ResetPassword } from './core/components/auth/reset-password/reset-password';

import { adminGuard } from './shared/guards/admin.guard';

export const routes: Routes = [
  // Public Routes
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
  {
    path: 'verify-otp',
    component: VerifyOtp
  },
  {
    path: 'reset-password',
    component: ResetPassword
  },
  {
    path: 'signup',
    component: Signup
  },

  // Admin Routes
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadChildren: () =>
      import('./private/components/admin/admin.routes')
        .then(m => m.ADMIN_ROUTES)
  },

  // Fallback
  {
    path: '**',
    redirectTo: ''
  }
];
