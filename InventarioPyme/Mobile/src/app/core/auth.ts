import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { CanMatchFn, Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const esLogin = req.url.endsWith('/auth/login');
  const token = auth.token();
  const pedido = token && !esLogin ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(pedido).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401 && !esLogin) void auth.salir('vencida');
      return throwError(() => error);
    }),
  );
};

export const conSesion: CanMatchFn = () =>
  inject(AuthService).token() !== null ? true : inject(Router).createUrlTree(['/login']);

export const sinSesion: CanMatchFn = () =>
  inject(AuthService).token() === null ? true : inject(Router).createUrlTree(['/']);
