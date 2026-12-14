import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, finalize, shareReplay, tap } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { LoginRequest, RegisterRequest, ResetPasswordRequest, Session } from '../models/auth.model';
import { MessageResponse } from '../models/common.model';
import { decodeToken } from '../utils/decode-token';

const SESSION_KEY = 'eren_store_session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  private session = signal<Session | null>(readSession());
  private pendingRefresh: Observable<Session> | null = null;

  readonly accessToken = computed(() => this.session()?.accessToken ?? null);
  readonly currentUser = computed(() => {
    const token = this.accessToken();
    return token ? decodeToken(token) : null;
  });
  readonly isLoggedIn = computed(() => this.currentUser() !== null);
  readonly currentRole = computed(() => this.currentUser()?.role ?? null);
  // satıcılar da alışveriş yapabilir, yönetici hesabı yapamaz
  readonly canShop = computed(() => this.currentRole() === 'Customer' || this.currentRole() === 'Seller');

  constructor() {
    // başka sekmede giriş, çıkış ya da yenileme olursa bu sekme de güncellensin
    window.addEventListener('storage', event => {
      if (event.key === SESSION_KEY) this.session.set(readSession());
    });
  }

  login(request: LoginRequest): Observable<Session> {
    return this.http.post<Session>(`${API_BASE_URL}/auth/login`, request).pipe(tap(s => this.saveSession(s)));
  }

  register(request: RegisterRequest): Observable<MessageResponse> {
    return this.http.post<MessageResponse>(`${API_BASE_URL}/auth/register`, request);
  }

  verifyEmail(email: string, code: string): Observable<Session> {
    return this.http
      .post<Session>(`${API_BASE_URL}/auth/verify-email`, { email, code })
      .pipe(tap(s => this.saveSession(s)));
  }

  resendVerification(email: string): Observable<MessageResponse> {
    return this.http.post<MessageResponse>(`${API_BASE_URL}/auth/resend-verification`, { email });
  }

  forgotPassword(email: string): Observable<MessageResponse> {
    return this.http.post<MessageResponse>(`${API_BASE_URL}/auth/forgot-password`, { email });
  }

  resetPassword(request: ResetPasswordRequest): Observable<MessageResponse> {
    return this.http.post<MessageResponse>(`${API_BASE_URL}/auth/reset-password`, request);
  }

  // refresh token tek kullanımlık; aynı anda düşen istekler tek yenilemeyi paylaşır
  refresh(): Observable<Session> {
    this.pendingRefresh ??= this.http
      .post<Session>(`${API_BASE_URL}/auth/refresh`, { refreshToken: this.session()?.refreshToken ?? '' })
      .pipe(
        tap(s => this.saveSession(s)),
        finalize(() => (this.pendingRefresh = null)),
        shareReplay(1),
      );
    return this.pendingRefresh;
  }

  logout(): void {
    // sunucu yanıt vermese de bu cihazdaki oturum kapanır
    this.http.post(`${API_BASE_URL}/auth/logout`, null).subscribe({ error: () => undefined });
    this.clearSession();
    this.router.navigate(['/']);
  }

  clearSession(): void {
    localStorage.removeItem(SESSION_KEY);
    this.session.set(null);
  }

  private saveSession(session: Session): void {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    this.session.set(session);
  }
}

function readSession(): Session | null {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) ?? 'null');
  } catch {
    return null;
  }
}
