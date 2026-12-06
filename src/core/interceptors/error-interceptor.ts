import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError } from 'rxjs';
import { AuthService } from '../services/auth-service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((error) => {
      console.log(error);

      if (error) {
        switch (error.status) {
          case 400:
            if (error.error.errors) {
              const modelStateErrors = [];
              for (const key in error.error.errors) {
                if (error.error.errors[key]) {
                  modelStateErrors.push(error.error.errors[key]);
                }
              }
              console.log(modelStateErrors.flat());
              throw modelStateErrors.flat();
            }
            break;

          case 401:
            authService.logoutClient();
            break;

          case 404:
            router.navigateByUrl('/not-found');
            break;

          case 500:
            router.navigateByUrl('/server-error');
            break;

          // default:
          //   messageService.add({ severity: 'error', summary: 'Something went wrong' });
          //   break;
        }
      }

      throw error;
    }),
  );
};
