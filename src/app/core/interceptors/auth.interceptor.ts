import { HttpInterceptorFn } from '@angular/common/http';
import { STATIC_ACCESS_TOKEN } from '../constants/auth.constants';

export const authInterceptor: HttpInterceptorFn = (req, next) => {

  const authReq = req.clone({
    setHeaders: {
      Authorization: `Bearer ${STATIC_ACCESS_TOKEN}`
    }
  });

  return next(authReq);
};
