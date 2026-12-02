import { HttpInterceptorFn } from '@angular/common/http';

/** Headers commonly expected by Spring Boot JSON REST APIs. */
export const jsonApiInterceptor: HttpInterceptorFn = (req, next) => {
  if (req.headers.has('X-Skip-Default-Headers')) {
    return next(req);
  }

  return next(
    req.clone({
      setHeaders: {
        Accept: 'application/json',
      },
    }),
  );
};