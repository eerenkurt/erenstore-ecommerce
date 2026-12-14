import { Component, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { errorMessage } from '../../../core/utils/error-message';
import { orEmpty } from '../../../core/utils/input-transforms';
import { AuthShellComponent } from '../../../shared/components/auth-shell/auth-shell.component';

@Component({
  selector: 'app-reset-password',
  imports: [FormsModule, RouterLink, AuthShellComponent],
  template: `
    <app-auth-shell heading="Yeni Şifre" [subheading]="email()">
      @if (!email() || !token()) {
        <p class="error-note">Bağlantı eksik ya da hatalı. Lütfen yeni bir bağlantı isteyin.</p>
      } @else {
        <form (ngSubmit)="submit()" #form="ngForm" class="space-y-4">
          <div>
            <label class="label" for="password">Yeni şifre</label>
            <input class="field" id="password" type="password" name="password" [(ngModel)]="password"
              required minlength="8" maxlength="72" autocomplete="new-password" />
            <p class="mt-1.5 text-xs text-slate-400">En az 8 karakter</p>
          </div>
          @if (error()) {
            <p class="error-note" role="alert">{{ error() }}</p>
          }
          <button type="submit" class="btn-primary w-full" [disabled]="loading() || form.invalid">
            {{ loading() ? 'Kaydediliyor...' : 'Şifreyi Yenile' }}
          </button>
        </form>
      }
      <p class="mt-6 text-center text-sm"><a routerLink="/sifremi-unuttum" class="link">Yeni bağlantı iste</a></p>
    </app-auth-shell>
  `,
})
export class ResetPasswordComponent {
  // e-postadaki bağlantının sorgu parametreleri
  email = input('', { transform: orEmpty });
  token = input('', { transform: orEmpty });

  password = '';
  loading = signal(false);
  error = signal('');

  private auth = inject(AuthService);
  private toast = inject(ToastService);
  private router = inject(Router);

  submit(): void {
    this.loading.set(true);
    this.error.set('');
    this.auth.resetPassword({ email: this.email(), token: this.token(), newPassword: this.password }).subscribe({
      next: response => {
        this.toast.show(response.message);
        this.router.navigate(['/giris']);
      },
      error: error => {
        this.error.set(errorMessage(error));
        this.loading.set(false);
      },
    });
  }
}
