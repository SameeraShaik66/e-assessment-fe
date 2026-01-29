import { inject } from '@angular/core';
import { AuthService } from '../services/auth.services';
import { Injectable } from '@angular/core';
import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
  HttpInterceptorFn
} from '@angular/common/http';
import { Observable } from 'rxjs';
 
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const token = authService.getAccessToken() || 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIyNSIsImVtYWlsIjoidGVzdHVzZXIxQGdtYWlsLmNvbSIsInJvbGUiOiJST0xFX0FETUlOIiwiaWF0IjoxNzY5NzE1NjA3LCJleHAiOjE3Njk3MTkyMDd9.tTtPG16AJyKBWPPSVLhjiFEOv7SNZueD5sptFD2IT6c';
 
  if (!token || req.url.includes('/auth/')) {
    return next(req);
  }
 
  const authReq = req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`
    }
  });
 
  return next(authReq);
};

@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  intercept(
    req: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {

    const token = localStorage.getItem('accessToken');

    if (!token) {
      return next.handle(req);
    }

    const authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });

    return next.handle(authReq);
  }
}