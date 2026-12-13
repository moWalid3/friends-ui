import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, EMPTY, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { LoginData, RegisterData, User } from '../types/auth';
import { LikesService } from './likes-service';

@Service()
export class AuthService {
  private likesService = inject(LikesService);
  private http = inject(HttpClient);
  private router = inject(Router);
  private baseUrl = environment.baseUrl;
  private user = signal<User | undefined>(undefined);
  currentUser = this.user.asReadonly();
  interval = signal<number | undefined>(undefined);

  initializeAuth() {
    return this.refreshToken().pipe(
      tap(() => this.startTokenRefreshInterval()),
      catchError(() => EMPTY),
    );
  }

  getUserRoles(user: User): string[] {
    const payload = user.token.split('.')[1];

    const decoded = atob(payload);
    const jsonPayload = JSON.parse(decoded);

    const roleClaim = 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role';

    const roles = jsonPayload[roleClaim];

    if (!roles) {
      return [];
    }

    return Array.isArray(roles) ? roles : [roles];
  }

  register(registerData: RegisterData) {
    return this.http
      .post<User>(this.baseUrl + '/auth/register', registerData, { withCredentials: true })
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
      .post<User>(this.baseUrl + '/auth/login', loginData, { withCredentials: true })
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
      .post<User>(this.baseUrl + '/auth/refresh-token', {}, { withCredentials: true })
      .pipe(
        tap({
          next: (user) => {
            this.user.set(user);
          },
          // error: () => {
          //   this.logout();
          // },
        }),
      );
  }

  startTokenRefreshInterval() {
    if (this.interval() === undefined) {
      const interval = setInterval(
        () => this.refreshToken().subscribe(),
        environment.tokenExpirationInMinutes * 60 * 1000,
      );

      this.interval.set(interval);
    }
  }

  logout() {
    this.http.post(this.baseUrl + '/auth/logout', {}, { withCredentials: true }).subscribe();
    this.logoutClient();
  }

  logoutClient() {
    clearInterval(this.interval());
    this.interval.set(undefined);
    this.user.set(undefined);
    this.router.navigateByUrl('/sign-in');
    this.likesService.clearLikedMemberIds();
  }

  updateCurrentUserProfile(name: string, imageUrl: string | null) {
    this.user.update((user) => (user ? { ...user, name, imageUrl } : user));
  }

  updateCurrentUserImage(imageUrl: string | null) {
    this.user.update((user) => (user ? { ...user, imageUrl } : user));
  }
}
