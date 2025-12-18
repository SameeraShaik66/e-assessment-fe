// src/main.ts
import { bootstrapApplication } from '@angular/platform-browser';
import { importProvidersFrom } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AppComponent } from './app/app';
// import { provideHttpClient } from '@angular/common/http';
import { AttemptAssessment } from './app/private/components/attempt-assessment/attempt-assessment';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
// import { AppComponent } from './app/app.component';
import { authInterceptor } from './app/core/interceptors/auth.interceptor';

import { appConfig } from './app/app.config';

const routes: Routes = [  
  { path: 'private/attempt-assessment', component: AttemptAssessment },
  // Redirect root to the assessment (avoid redirecting '/' -> '/' which causes infinite loop)
  { path: '', redirectTo: 'private/attempt-assessment', pathMatch: 'full' },
  // Fallback route - sends unknown URLs to root (or replace with a 404 component)
  { path: '**', redirectTo: '', pathMatch: 'full' }
];

bootstrapApplication(AppComponent, {
  providers: [
    // register HttpClient for services
    provideHttpClient(withInterceptors([authInterceptor])),

    // register the router with the above routes
    importProvidersFrom(RouterModule.forRoot(routes))
  ]
}).catch(err => console.error(err));


