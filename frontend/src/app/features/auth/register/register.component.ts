import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { errorMessage } from '../../../core/utils/error-message';
import { AuthShellComponent } from '../../../shared/components/auth-shell/auth-shell.component';

@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterLink, AuthShellComponent],
  template: `
    <app-auth-shell heading="Kayıt Ol" subheading="Yeni hesap oluşturun">
      <form (ngSubmit)="submit()" #form="ngForm" class="space-y-4">
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="label" for="firstName">Ad</label>
            <input class="field" id="firstName" name="firstName" [(ngModel)]="model.firstName" required maxlength="50" autocomplete="given-name" />
          </div>
          <div>
            <label class="label" for="lastName">Soyad</label>
            <input class="field" id="lastName" name="lastName" [(ngModel)]="model.lastName" required maxlength="50" autocomplete="family-name" />
          </div>
        </div>
        <div>
          <label class="label" for="email">E-posta</label>
          <input class="field" id="email" type="email" name="email" [(ngModel)]="model.email" required email autocomplete="email" />
        </div>
        <div>
          <label class="label" for="phone">Telefon (isteğe bağlı)</label>
          <input class="field" id="phone" type="tel" name="phone" [(ngModel)]="model.phoneNumber" placeholder="05xx xxx xx xx" autocomplete="tel" />
        </div>
        <div>
          <label class="label" for="password">Şifre</label>
          <input class="field" id="password" type="password" name="password" [(ngModel)]="model.password"
            required minlength="8" maxlength="72" autocomplete="new-password" />
          <p class="mt-1.5 text-xs text-slate-400">En az 8 karakter</p>
        </div>
        @if (error()) {
          <p class="error-note" role="alert">{{ error() }}</p>
        }
        <button type="submit" class="btn-primary w-full" [disabled]="loading() || form.invalid">
          {{ loading() ? 'Kaydediliyor...' : 'Kayıt Ol' }}
        </button>
        <p class="text-xs text-slate-400 text-center leading-relaxed">
          Kayıt olarak <a routerLink="/kullanim-kosullari" class="link">kullanım koşullarını</a> kabul etmiş olursunuz.
        </p>
      </form>
      <p class="mt-6 text-center text-sm text-slate-500">
        Hesabınız var mı? <a routerLink="/giris" class="link">Giriş Yap</a>
      </p>
    </app-auth-shell>
  `,
})
export class RegisterComponent {
  model = { firstName: '', lastName: '', email: '', phoneNumber: '', password: '' };
  loading = signal(false);
  error = signal('');

  private auth = inject(AuthService);
  private router = inject(Router);

  submit(): void {
    this.loading.set(true);
    this.error.set('');
    const phoneNumber = this.model.phoneNumber.replace(/\s/g, '') || undefined;
    this.auth.register({ ...this.model, phoneNumber }).subscribe({
      next: () => this.router.navigate(['/dogrula'], { queryParams: { email: this.model.email } }),
      error: error => {
        this.error.set(errorMessage(error));
        this.loading.set(false);
      },
    });
  }
}
