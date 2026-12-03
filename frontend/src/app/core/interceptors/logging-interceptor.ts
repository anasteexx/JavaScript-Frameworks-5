import {
  HttpInterceptorFn,
  HttpResponse,
  HttpErrorResponse
} from '@angular/common/http';

import {
  catchError,
  tap,
  throwError
} from 'rxjs';

export const loggingInterceptor: HttpInterceptorFn = (req, next) => {
  const started = performance.now();

  console.info(`[HTTP] ${req.method} ${req.url}`);

  return next(req).pipe(
    tap(event => {
      if (event instanceof HttpResponse) {
        const duration = Math.round(performance.now() - started);

        console.info(
          `[HTTP] ${req.method} ${req.url} | ` +
          `${event.status} | ${duration} ms`
        );
      }
    }),

    catchError((error: HttpErrorResponse) => {
      let message: string;

      switch (error.status) {
        case 0:
          message = 'Не вдалося підключитися до сервера.';
          break;

        case 400:
          message = 'Некоректні дані запиту.';
          break;

        case 404:
          message = 'Запитаний ресурс не знайдено.';
          break;

        case 500:
          message = 'Внутрішня помилка сервера.';
          break;

        default:
          message = 'Помилка під час виконання запиту.';
      }

      console.error(
        `[HTTP ERROR] ${req.method} ${req.url}`,
        {
          status: error.status,
          message,
          details: error.message
        }
      );

      return throwError(() => error);
    })
  );
};