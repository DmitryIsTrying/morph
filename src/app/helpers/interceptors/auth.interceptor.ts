import {
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '../../data/services/auth.service';

let isRefreshing = false;

export const authTokenInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const token = authService.access;

  if (!token) return next(req);

  if (isRefreshing) {
    return tryRefreshToken(authService, req, next);
  }

  return next(addToken(req, token)).pipe(
    catchError((error) => {
      if (error.status === 403) {
        return tryRefreshToken(authService, req, next);
      }

      return throwError(() => error);
    })
  );
};

const tryRefreshToken = (
  authService: AuthService,
  req: HttpRequest<any>,
  next: HttpHandlerFn
) => {
  if (!isRefreshing) {
    isRefreshing = true;
    return authService.refreshAuthToken().pipe(
      switchMap(({ access_token }) => {
        isRefreshing = false;
        return next(addToken(req, access_token));
      })
    );
  }

  return next(addToken(req, authService.access!));
};

const addToken = (req: HttpRequest<any>, token: string) =>
  req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`,
    },
  });
