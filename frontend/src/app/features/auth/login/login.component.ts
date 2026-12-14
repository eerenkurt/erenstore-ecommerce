import { Component, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { errorCode, errorMessage } from '../../../core/utils/error-message';
import { AuthShellComponent } from '../../../shared/components/auth-shell/auth-shell.component';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink, AuthShellComponent],
  template: `
    <app-auth-shell heading="Giriş Yap" subheading="Hesabınıza erişin">
      <form (ngSubmit)="submit()" #form="ngForm" class="space-y-4">
        <div>
          <label class="label" for="email">E-posta</label>
          <input class="field" id="email" type="email" name="email" [(ngModel)]="email" required autocomplete="email" />
        </div>
        <div>
          <div class="flex justify-between">
            <label class="label" for="password">Şifre</label>
            <a routerLink="/sifremi-unuttum" class="link text-xs">Şifremi unuttum</a>
          </div>
          <input class="field" id="password" type="password" name="password" [(ngModel)]="password" required autocomplete="current-password" />
        </div>
        @if (error()) {
          <p class="error-note" role="alert">{{ error() }}</p>
        }
        <button type="submit" class="btn-primary w-full" [disabled]="loading() || form.invalid">
          {{ loading() ? 'Giriş yapılıyor...' : 'Giriş Yap' }}
        </button>
      </form>
      <p class="mt-6 text-center text-sm text-slate-500">
        Hesabınız yok mu? <a routerLink="/kayit" class="link">Kayıt Ol</a>
      </p>
    </app-auth-shell>
  `,
})
export class LoginComponent {
  // girişe yönlendirilen kullanıcı, girişten sonra kaldığı sayfaya döner
  returnUrl = input<string>();

  email = '';
  password = '';
  loading = signal(false);
  error = signal('');

  private auth = inject(AuthService);
  private router = inject(Router);

  submit(): void {
    this.loading.set(true);
    this.error.set('');
    this.auth.login({ email: this.email, password: this.password }).subscribe({
      next: () => this.router.navigateByUrl(this.returnUrl() ?? this.homeForRole()),
      error: error => {
        this.loading.set(false);
        if (errorCode(error) === 'EmailNotConfirmed') {
          this.router.navigate(['/dogrula'], { queryParams: { email: this.email } });
          return;
        }
        this.error.set(errorMessage(error));
      },
    });
  }

  private homeForRole(): string {
    switch (this.auth.currentRole()) {
      case 'Admin': return '/admin';
      case 'Seller': return '/satici';
      default: return '/';
    }
  }
}
