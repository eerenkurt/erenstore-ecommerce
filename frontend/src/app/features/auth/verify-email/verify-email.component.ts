import { Component, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { errorMessage } from '../../../core/utils/error-message';
import { orEmpty } from '../../../core/utils/input-transforms';
import { AuthShellComponent } from '../../../shared/components/auth-shell/auth-shell.component';

@Component({
  selector: 'app-verify-email',
  imports: [FormsModule, RouterLink, AuthShellComponent],
  template: `
    <app-auth-shell heading="E-postanı Doğrula" [subheading]="email() + ' adresine gelen 6 haneli kodu girin'">
      <form (ngSubmit)="submit()" #form="ngForm" class="space-y-4">
        <div>
          <label class="label" for="code">Doğrulama kodu</label>
          <input class="field text-center text-lg tracking-[0.4em]" id="code" name="code" [(ngModel)]="code"
            required pattern="[0-9]{6}" maxlength="6" inputmode="numeric" autocomplete="one-time-code" />
        </div>
        @if (error()) {
          <p class="error-note" role="alert">{{ error() }}</p>
        }
        <button type="submit" class="btn-primary w-full" [disabled]="loading() || form.invalid">
          {{ loading() ? 'Doğrulanıyor...' : 'Doğrula' }}
        </button>
      </form>
      <p class="mt-6 text-center text-sm text-slate-500">
        Kod gelmedi mi?
        <button type="button" class="link" (click)="resend()">Yeniden gönder</button>
        <span class="mx-1">·</span>
        <a routerLink="/giris" class="link">Girişe dön</a>
      </p>
    </app-auth-shell>
  `,
})
export class VerifyEmailComponent {
  email = input('', { transform: orEmpty });

  code = '';
  loading = signal(false);
  error = signal('');

  private auth = inject(AuthService);
  private toast = inject(ToastService);
  private router = inject(Router);

  submit(): void {
    this.loading.set(true);
    this.error.set('');
    this.auth.verifyEmail(this.email(), this.code).subscribe({
      next: () => {
        this.toast.show('E-postanız doğrulandı. Hoş geldiniz!');
        this.router.navigate(['/']);
      },
      error: error => {
        this.error.set(errorMessage(error));
        this.loading.set(false);
      },
    });
  }

  resend(): void {
    this.auth.resendVerification(this.email()).subscribe({
      next: response => this.toast.show(response.message),
      error: error => this.toast.error(error),
    });
  }
}
