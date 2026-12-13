import { inject } from '@angular/core';
import { CanActivateFn, RedirectCommand, Router } from '@angular/router';
import { AuthService } from '../services/auth-service';
import { AppRole } from '../types/admin';

export const roleGuard =
  (...allowedRoles: AppRole[]): CanActivateFn =>
  () => {
    const authService = inject(AuthService);
    const router = inject(Router);
    const user = authService.currentUser();

    if (
      user &&
      authService.getUserRoles(user).some((role) => allowedRoles.includes(role as AppRole))
    ) {
      return true;
    }

    return new RedirectCommand(router.parseUrl('/'));
  };
