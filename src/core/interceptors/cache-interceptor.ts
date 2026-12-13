import { HttpEvent, HttpInterceptorFn, HttpParams, HttpResponse } from '@angular/common/http';
import { of, tap } from 'rxjs';

type CacheEntry = {
  response: HttpEvent<unknown>;
  timestamp: number;
};

const cache = new Map<string, CacheEntry>();
const CACHE_DURATION_MS = 5 * 60 * 1000; // 5 mins

const generateCacheKey = (url: string, params: HttpParams): string => {
  const paramString = params
    .keys()
    .map((key) => `${key}=${params.get(key)}`)
    .join('&');

  return paramString ? `${url}?${paramString}` : url;
};

export const cacheInterceptor: HttpInterceptorFn = (req, next) => {
  const invalidateCache = (urlPattern: string) => {
    for (const key of cache.keys()) {
      if (key.includes(urlPattern)) {
        cache.delete(key);
      }
    }
  };

  const updateCachedBody = (urlPattern: string, update: (body: unknown) => unknown) => {
    for (const [key, entry] of cache.entries()) {
      if (!key.includes(urlPattern)) continue;

      if (entry.response instanceof HttpResponse) {
        cache.set(key, {
          response: entry.response.clone({ body: update(entry.response.body) }),
          timestamp: Date.now(),
        });
      } else {
        cache.delete(key);
      }
    }
  };

  const cacheKey = generateCacheKey(req.url, req.params);

  if (req.method !== 'GET' && req.url.includes('/likes')) {
    invalidateCache('/likes');
  }

  if (req.method !== 'GET' && req.url.includes('/messages')) {
    invalidateCache('/messages');
  }

  if (req.method !== 'GET' && req.url.includes('/photos')) {
    invalidateCache('/photos');
    invalidateCache('/members');
  }

  if (req.method !== 'GET' && req.url.includes('/members')) {
    invalidateCache('/members');
  }

  if (req.method.includes('POST') && req.url.includes('/logout')) {
    cache.clear();
  }

  if (req.method === 'GET') {
    const cachedResponse = cache.get(cacheKey);

    if (cachedResponse) {
      const isExpired = Date.now() - cachedResponse.timestamp > CACHE_DURATION_MS;

      if (isExpired) {
        cache.delete(cacheKey);
      } else {
        return of(cachedResponse.response);
      }
    }
  }

  return next(req).pipe(
    tap((response) => {
      if (req.method === 'GET') {
        cache.set(cacheKey, { response, timestamp: Date.now() });
        return;
      }

      if (!(response instanceof HttpResponse) || response.status < 200 || response.status >= 300) {
        return;
      }

      if (req.method === 'PUT' && req.url.includes('/admin/edit-roles/')) {
        const updatedUser = response.body as { id?: string } | null;
        if (updatedUser?.id) {
          updateCachedBody('/admin/users-with-roles', (body) => {
            if (!Array.isArray(body)) return body;
            const index = body.findIndex((user: { id?: string }) => user.id === updatedUser.id);
            if (index < 0) return [...body, updatedUser];
            return body.map((user: { id?: string }) =>
              user.id === updatedUser.id ? updatedUser : user,
            );
          });
        }
      }

      const photoId = req.url.split('/').pop();
      if (
        photoId &&
        ((req.method === 'PUT' && req.url.includes('/admin/approve-photo/')) ||
          (req.method === 'DELETE' && req.url.includes('/admin/reject-photo/')))
      ) {
        updateCachedBody('/admin/pending-approval-photos', (body) =>
          Array.isArray(body)
            ? body.filter((photo: { id?: string }) => photo.id !== photoId)
            : body,
        );
      }
    }),
  );
};
