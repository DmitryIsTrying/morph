import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { catchError, tap, throwError } from 'rxjs';
import { AuthData } from '../interfaces/profile.interface';
import { BASE_API_URL } from './profile.service';

const TOKEN_COOKIE_KEY = 'token';
const REFRESH_COOKIE_KEY = 'refreshToken';

type LoginPayload = {
  username: string;
  password: string;
};

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  http = inject(HttpClient);
  cookieService = inject(CookieService);
  router = inject(Router);
  access?: string;
  refresh?: string;

  get isAuth() {
    if (!this.access) {
      this.access = this.cookieService.get(TOKEN_COOKIE_KEY);
      this.refresh = this.cookieService.get(REFRESH_COOKIE_KEY);
    }
    return !!this.access;
  }

  login({ username, password }: LoginPayload) {
    const fd = new FormData();

    fd.append('username', username);
    fd.append('password', password);
    return this.http
      .post<AuthData>(`${BASE_API_URL}auth/token`, fd)
      .pipe(tap(this.saveTokens));
  }

  refreshAuthToken() {
    return this.http
      .post<AuthData>(`${BASE_API_URL}auth/refresh`, {
        refresh_token: this.refresh,
      })
      .pipe(
        tap(this.saveTokens),
        catchError((err) => {
          this.logout();
          return throwError(() => err);
        })
      );
  }

  logout() {
    this.cookieService.deleteAll();
    this.access = undefined;
    this.refresh = undefined;
    this.router.navigate(['/login']);
  }

  saveTokens({ access_token, refresh_token }: AuthData) {
    this.access = access_token;
    this.refresh = refresh_token;

    this.cookieService.set(TOKEN_COOKIE_KEY, this.access);
    this.cookieService.set(REFRESH_COOKIE_KEY, this.refresh);
  }
}
