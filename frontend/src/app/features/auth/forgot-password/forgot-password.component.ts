import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { errorMessage } from '../../../core/utils/error-message';
import { AuthShellComponent } from '../../../shared/components/auth-shell/auth-shell.component';

@Component({
  selector: 'app-forgot-password',
  imports: [FormsModule, RouterLink, AuthShellComponent],
  template: `
    <app-auth-shell heading="Şifremi Unuttum" subheading="Yenileme bağlantısını e-postanıza gönderelim">
      @if (message()) {
        <p class="info-note" role="status">{{ message() }}</p>
      } @else {
        <form (ngSubmit)="submit()" #form="ngForm" class="space-y-4">
          <div>
            <label class="label" for="email">E-posta</label>
            <input class="field" id="email" type="email" name="email" [(ngModel)]="email" required email autocomplete="email" />
          </div>
          @if (error()) {
            <p class="error-note" role="alert">{{ error() }}</p>
          }
          <button type="submit" class="btn-primary w-full" [disabled]="loading() || form.invalid">
            {{ loading() ? 'Gönderiliyor...' : 'Bağlantı Gönder' }}
          </button>
        </form>
      }
      <p class="mt-6 text-center text-sm"><a routerLink="/giris" class="link">Girişe dön</a></p>
    </app-auth-shell>
  `,
})
export class ForgotPasswordComponent {
  email = '';
  loading = signal(false);
  error = signal('');
  message = signal('');

  private auth = inject(AuthService);

  submit(): void {
    this.loading.set(true);
    this.error.set('');
    this.auth.forgotPassword(this.email).subscribe({
      next: response => this.message.set(response.message),
      error: error => {
        this.error.set(errorMessage(error));
        this.loading.set(false);
      },
    });
  }
}
