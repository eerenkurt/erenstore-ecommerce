import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';
import { TabLink } from '../tab-nav/tab-nav.component';
import { ThemeToggleComponent } from '../theme-toggle/theme-toggle.component';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive, ThemeToggleComponent],
  template: `
    <nav class="sticky top-0 z-40 bg-white border-b border-slate-200">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        <a routerLink="/" (click)="closeMenu()" class="flex flex-col flex-shrink-0 group">
          <span class="font-logo text-[20px] font-bold tracking-tight leading-none text-slate-900">Eren<span class="text-brand-700">Store</span></span>
          <svg class="w-full h-[7px] mt-[3px] text-brand-600 group-hover:text-brand-700 transition-colors" viewBox="0 0 100 10" preserveAspectRatio="none" fill="none" aria-hidden="true">
            <path d="M4 3 C 32 9.5, 68 9.5, 91 3.5" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
            <path d="M91 3.5 L 86.5 1.8 M91 3.5 L 89.6 8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
          </svg>
        </a>

        <div class="hidden md:flex items-center gap-6 text-sm text-slate-500">
          @for (link of links(); track link.path) {
            <a [routerLink]="link.path" routerLinkActive="text-brand-700" class="hover:text-slate-900 transition-colors">{{ link.label }}</a>
          }
        </div>

        <div class="ml-auto md:ml-0 flex items-center gap-1 text-sm text-slate-500">
          <app-theme-toggle />
          @if (auth.canShop()) {
            <a routerLink="/sepetim" routerLinkActive="text-brand-700" class="relative p-2 hover:text-slate-900 transition-colors"
              [attr.aria-label]="'Sepetim, ' + cart.itemCount() + ' ürün'">
              <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
                <path d="M6 8h12l1 12H5L6 8zM9 8V6.5a3 3 0 016 0V8" />
              </svg>
              @if (cart.itemCount() > 0) {
                <span class="absolute top-0 right-0 min-w-4 h-4 px-1 rounded-full bg-brand-700 text-white text-[10px] font-semibold flex items-center justify-center">{{ cart.itemCount() }}</span>
              }
            </a>
          }
          <div class="hidden md:flex items-center gap-4 ml-3">
            @if (auth.isLoggedIn()) {
              <button type="button" (click)="auth.logout()" class="hover:text-slate-900 transition-colors cursor-pointer">Çıkış</button>
            } @else {
              <a routerLink="/giris" class="hover:text-slate-900 transition-colors">Giriş Yap</a>
              <a routerLink="/kayit" class="btn-primary px-4 py-1.5">Kayıt Ol</a>
            }
          </div>
        </div>

        <!-- Mobile hamburger -->
        <button (click)="toggleMenu()" aria-label="Menü"
          class="md:hidden p-2 -mr-2 text-slate-600 hover:text-slate-900 transition-colors">
          @if (menuOpen()) {
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          } @else {
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          }
        </button>
      </div>

      <!-- Mobile menu -->
      @if (menuOpen()) {
        <div class="md:hidden border-t border-slate-200 bg-white px-4 py-3 flex flex-col gap-1 text-sm text-slate-600">
          @for (link of links(); track link.path) {
            <a [routerLink]="link.path" (click)="closeMenu()" routerLinkActive="text-brand-800 bg-brand-50" class="px-3 py-2.5 rounded-lg">{{ link.label }}</a>
          }
          @if (auth.isLoggedIn()) {
            <button type="button" (click)="logout()" class="px-3 py-2.5 rounded-lg text-left cursor-pointer">Çıkış</button>
          } @else {
            <a routerLink="/giris" (click)="closeMenu()" class="px-3 py-2.5 rounded-lg">Giriş Yap</a>
            <a routerLink="/kayit" (click)="closeMenu()" class="btn-primary mt-1">Kayıt Ol</a>
          }
        </div>
      }
    </nav>
  `,
})
export class NavbarComponent {
  auth = inject(AuthService);
  cart = inject(CartService);
  menuOpen = signal(false);

  // menü role göre değişir; masaüstü ve mobil aynı listeyi kullanır
  links = computed<TabLink[]>(() => {
    const products = { label: 'Ürünler', path: '/urunler' };
    const account = { label: 'Hesabım', path: '/hesabim' };
    const shopping = [
      { label: 'Favorilerim', path: '/favorilerim' },
      { label: 'Siparişlerim', path: '/siparislerim' },
    ];
    switch (this.auth.currentRole()) {
      case 'Admin': return [products, { label: 'Yönetim', path: '/admin' }, account];
      case 'Seller': return [products, { label: 'Mağazam', path: '/satici' }, ...shopping, account];
      case 'Customer': return [products, ...shopping, account];
      default: return [products, { label: 'Satıcı Ol', path: '/satici-ol' }];
    }
  });

  toggleMenu(): void {
    this.menuOpen.update(open => !open);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  logout(): void {
    this.closeMenu();
    this.auth.logout();
  }
}
