import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Role } from '../models/auth.model';
import { AuthService } from '../services/auth.service';

export const roleGuard =
  (...roles: Role[]): CanActivateFn =>
  (_route, state) => {
    const auth = inject(AuthService);
    const router = inject(Router);

    const role = auth.currentRole();
    if (!role) return router.createUrlTree(['/giris'], { queryParams: { returnUrl: state.url } });
    return roles.includes(role) || router.parseUrl('/');
  };

// giriş yapmış kullanıcı giriş ve kayıt sayfalarını görmesin
export const guestGuard: CanActivateFn = () => !inject(AuthService).isLoggedIn() || inject(Router).parseUrl('/');
