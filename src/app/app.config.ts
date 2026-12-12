import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter, withComponentInputBinding, withViewTransitions } from '@angular/router';
import { MessageService } from '@openng/optimus-ui/api';
import { provideOptimus } from '@openng/optimus-ui/config';

import { MyPreset } from '../core/constants/theme-preset';
import { cacheInterceptor } from '../core/interceptors/cache-interceptor';
import { errorInterceptor } from '../core/interceptors/error-interceptor';
import { jwtInterceptor } from '../core/interceptors/jwt-interceptor';
import { loadingInterceptor } from '../core/interceptors/loading-interceptor';
import { AuthService } from '../core/services/auth-service';
import { MessagingService } from '../core/services/messaging-service';
import { PresenceService } from '../core/services/presence-service';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withViewTransitions(), withComponentInputBinding()),
    provideHttpClient(
      withInterceptors([jwtInterceptor, errorInterceptor, loadingInterceptor, cacheInterceptor]),
    ),
    provideOptimus({
      theme: {
        preset: MyPreset,
        options: { darkModeSelector: '.my-app-dark' },
      },
      ripple: true,
    }),
    provideAppInitializer(() => {
      inject(MessagingService);
      inject(PresenceService);
      const authService = inject(AuthService);
      return authService.initializeAuth();
    }),
    MessageService,
  ],
};
