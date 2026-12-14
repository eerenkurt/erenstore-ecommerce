import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { AuthService } from '../services/auth.service';

const withToken = (request: HttpRequest<unknown>, token: string | null) =>
  token ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : request;

// her isteğe token ekler; token'ın süresi dolduysa bir kez yenileyip isteği tekrarlar
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const authorized = withToken(request, auth.accessToken());
  // giriş uçlarındaki 401 "şifre yanlış" demektir, yenileme denenmez
  if (request.url.startsWith(`${API_BASE_URL}/auth/`)) return next(authorized);

  return next(authorized).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status !== 401 || !auth.accessToken()) return throwError(() => error);

      return auth.refresh().pipe(
        catchError((refreshError: HttpErrorResponse) => {
          // bağlantı koptuysa oturumu silme, yalnızca sunucu reddettiyse çıkış yap
          if (refreshError.status === 401) {
            auth.clearSession();
            router.navigate(['/giris'], { queryParams: { returnUrl: router.url } });
          }
          return throwError(() => refreshError);
        }),
        switchMap(session => next(withToken(request, session.accessToken))),
      );
    }),
  );
};
