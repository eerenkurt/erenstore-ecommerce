import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-seller-register',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-12">
      <div class="w-full max-w-sm">
        @if (submitted()) {
          <div class="text-center">
            <div class="mx-auto mb-5 w-12 h-12 rounded-full bg-brand-50 flex items-center justify-center">
              <svg class="w-6 h-6 text-brand-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h1 class="text-xl font-semibold text-slate-900">Başvurunuz Alındı</h1>
            <p class="mt-3 text-sm text-slate-500 leading-relaxed">
              Satıcı başvurunuz alındı. Admin onayından sonra giriş yapıp ürün ekleyebilirsiniz.
            </p>
            <a routerLink="/giris"
              class="mt-6 inline-block px-6 py-2.5 bg-brand-700 text-white text-sm font-medium rounded-lg hover:bg-brand-800 transition-colors">
              Giriş Sayfasına Dön
            </a>
          </div>
        } @else {
          <div class="text-center mb-8">
            <h1 class="text-2xl font-semibold text-slate-900">Satıcı Ol</h1>
            <p class="mt-1 text-sm text-slate-500">Mağazanızı açın, ürünlerinizi satmaya başlayın</p>
          </div>
          <form (ngSubmit)="onSubmit()" class="space-y-4">
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block text-xs font-medium text-slate-700 mb-1.5">Ad</label>
                <input type="text" name="firstName" [(ngModel)]="firstName" required
                  class="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg outline-none focus:border-brand-600 transition-colors bg-white" />
              </div>
              <div>
                <label class="block text-xs font-medium text-slate-700 mb-1.5">Soyad</label>
                <input type="text" name="lastName" [(ngModel)]="lastName" required
                  class="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg outline-none focus:border-brand-600 transition-colors bg-white" />
              </div>
            </div>
            <div>
              <label class="block text-xs font-medium text-slate-700 mb-1.5">E-posta</label>
              <input type="email" name="email" [(ngModel)]="email" required
                class="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg outline-none focus:border-brand-600 transition-colors bg-white" />
            </div>
            <div>
              <label class="block text-xs font-medium text-slate-700 mb-1.5">Şifre</label>
              <input type="password" name="password" [(ngModel)]="password" required
                class="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg outline-none focus:border-brand-600 transition-colors bg-white" />
            </div>
            <div>
              <label class="block text-xs font-medium text-slate-700 mb-1.5">Mağaza Adı</label>
              <input type="text" name="storeName" [(ngModel)]="storeName" required
                class="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg outline-none focus:border-brand-600 transition-colors bg-white" />
            </div>
            @if (error()) {
              <p class="text-xs text-red-600 bg-red-50 px-3 py-2 rounded-lg">{{ error() }}</p>
            }
            <button type="submit" [disabled]="loading()"
              class="w-full py-2.5 bg-brand-700 text-white text-sm font-medium rounded-lg hover:bg-brand-800 transition-colors disabled:opacity-50">
              {{ loading() ? 'Gönderiliyor...' : 'Başvuru Yap' }}
            </button>
          </form>
          <p class="mt-6 text-center text-sm text-slate-500">
            Müşteri olarak mı kayıt olacaksınız?
            <a routerLink="/kayit" class="text-brand-700 font-medium hover:underline ml-1">Kayıt Ol</a>
          </p>
        }
      </div>
    </div>
  `,
})
export class SellerRegisterComponent {
  firstName = '';
  lastName = '';
  email = '';
  password = '';
  storeName = '';
  loading = signal(false);
  error = signal('');
  submitted = signal(false);

  private auth = inject(AuthService);

  onSubmit(): void {
    if (!this.firstName || !this.lastName || !this.email || !this.password || !this.storeName) {
      this.error.set('Lütfen tüm alanları doldurun.');
      return;
    }
    this.loading.set(true);
    this.error.set('');
    this.auth.register({
      firstName: this.firstName,
      lastName: this.lastName,
      email: this.email,
      password: this.password,
      userType: 2,
      storeName: this.storeName,
    }).subscribe({
      next: () => {
        this.loading.set(false);
        this.submitted.set(true);
      },
      error: (err) => {
        this.error.set(err.error?.message ?? 'Başvuru gönderilemedi.');
        this.loading.set(false);
      },
    });
  }
}
