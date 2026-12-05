import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter, withViewTransitions } from '@angular/router';
import { provideOptimus } from '@openng/optimus-ui/config';

import { MyPreset } from '../core/constants/theme-preset';
import { loadingInterceptor } from '../core/interceptors/loading-interceptor';
import { routes } from './app.routes';
import { AuthService } from '../core/services/auth-service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withViewTransitions()),
    provideHttpClient(withInterceptors([loadingInterceptor])),
    provideOptimus({
      theme: {
        preset: MyPreset,
        options: { darkModeSelector: '.my-app-dark' },
      },
      ripple: true,
    }),
    provideAppInitializer(() => {
      const authService = inject(AuthService);
      return authService.initializeAuth();
    }),
  ],
};
