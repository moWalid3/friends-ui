import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { catchError, EMPTY, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { LoginData, RegisterData, User } from '../types/auth';

@Service()
export class AuthService {
  private apiUrl = environment.apiUrl;
  private http = inject(HttpClient);
  private user = signal<User | undefined>(undefined);
  currentUser = this.user.asReadonly();
  interval = signal<number | undefined>(undefined);

  initializeAuth() {
    return this.refreshToken().pipe(
      tap(() => {
        if (this.interval === undefined) {
          this.startTokenRefreshInterval();
        }
      }),
      catchError(() => {
        return EMPTY;
      }),
    );
  }

  register(registerData: RegisterData) {
    return this.http
      .post<User>(this.apiUrl + '/auth/register', registerData, { withCredentials: true })
      .pipe(
        tap({
          next: (user) => {
            this.user.set(user);
            this.startTokenRefreshInterval();
          },
        }),
      );
  }

  login(loginData: LoginData) {
    return this.http
      .post<User>(this.apiUrl + '/auth/login', loginData, { withCredentials: true })
      .pipe(
        tap({
          next: (user) => {
            this.user.set(user);
            this.startTokenRefreshInterval();
          },
        }),
      );
  }

  refreshToken() {
    return this.http
      .post<User>(this.apiUrl + '/auth/refresh-token', {}, { withCredentials: true })
      .pipe(
        tap({
          next: (user) => {
            this.user.set(user);
          },
          // error: () => {
          //   this.logout().subscribe();
          // },
        }),
      );
  }

  startTokenRefreshInterval() {
    const interval = setInterval(
      () => this.refreshToken().subscribe(),
      environment.tokenExpirationInMinutes * 1000,
    );
    this.interval.set(interval);
  }

  logout() {
    clearInterval(this.interval());

    return this.http
      .post(
        this.apiUrl + '/auth/logout',
        {},
        {
          withCredentials: true,
          headers: {
            authorization: `Bearer ${this.user()?.token}`,
          },
        },
      )
      .pipe(
        tap({
          next: () => {
            this.user.set(undefined);
          },
        }),
      );
  }
}
