import { HttpEvent, HttpInterceptorFn, HttpParams } from '@angular/common/http';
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
      }
    }),
  );
};
