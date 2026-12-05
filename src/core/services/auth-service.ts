import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { LoginData, RegisterData, User } from '../types/auth';

@Service()
export class AuthService {
  private apiUrl = environment.apiUrl;
  private http = inject(HttpClient);
  private user = signal<User | undefined>(undefined);
  currentUser = this.user.asReadonly();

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
      .subscribe({
        next: (user) => {
          this.user.set(user);
        },
        error: () => {
          this.logout();
        },
      });
  }

  startTokenRefreshInterval() {
    setInterval(() => this.refreshToken(), environment.tokenExpirationInMinutes * 1000);
  }

  logout() {
    this.http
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
      .subscribe({
        next: () => {
          this.user.set(undefined);
          // localStorage.removeItem('filters');
          // this.likesService.clearLikeIds();
          // this.presenceService.stopHubConnection();
        },
      });
  }
}
