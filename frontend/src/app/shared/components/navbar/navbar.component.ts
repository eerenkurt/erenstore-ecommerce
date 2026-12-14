import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="sticky top-0 z-50 bg-white border-b border-slate-100">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        <a routerLink="/" (click)="closeMenu()" class="flex flex-col flex-shrink-0 group">
          <span class="font-logo text-[20px] font-bold tracking-tight leading-none text-slate-900">Eren<span class="text-brand-700">Store</span></span>
          <svg class="w-full h-[7px] mt-[3px] text-brand-600 group-hover:text-brand-700 transition-colors" viewBox="0 0 100 10" preserveAspectRatio="none" fill="none" aria-hidden="true">
            <path d="M4 3 C 32 9.5, 68 9.5, 91 3.5" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
            <path d="M91 3.5 L 86.5 1.8 M91 3.5 L 89.6 8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
          </svg>
        </a>

        <!-- Desktop links -->
        <div class="hidden md:flex items-center gap-6 text-sm text-slate-500">
          <a routerLink="/urunler" routerLinkActive="text-brand-700" class="hover:text-slate-900 transition-colors">Ürünler</a>
          @if (auth.isLoggedIn() && auth.currentRole() === 'Customer') {
            <a routerLink="/sepetim" routerLinkActive="text-brand-700" class="hover:text-slate-900 transition-colors">Sepetim</a>
            <a routerLink="/siparislerim" routerLinkActive="text-brand-700" class="hover:text-slate-900 transition-colors">Siparişlerim</a>
            <a routerLink="/profilim" routerLinkActive="text-brand-700" class="hover:text-slate-900 transition-colors">Profilim</a>
          }
          @if (auth.isLoggedIn() && auth.currentRole() === 'Seller') {
            <a routerLink="/urunlerim" routerLinkActive="text-brand-700" class="hover:text-slate-900 transition-colors">Ürünlerim</a>
          }
          @if (auth.isLoggedIn() && auth.currentRole() === 'Admin') {
            <a routerLink="/admin" routerLinkActive="text-brand-700" class="hover:text-slate-900 transition-colors">Admin Panel</a>
          }
          @if (!auth.isLoggedIn()) {
            <a routerLink="/satici-ol" routerLinkActive="text-brand-700" class="hover:text-slate-900 transition-colors">Satıcı mısın?</a>
            <a routerLink="/giris" routerLinkActive="text-brand-700" class="hover:text-slate-900 transition-colors">Giriş Yap</a>
            <a routerLink="/kayit" class="px-4 py-1.5 bg-brand-700 text-white text-sm rounded-md hover:bg-brand-800 transition-colors">Kayıt Ol</a>
          } @else {
            <button (click)="auth.logout()" class="hover:text-slate-900 transition-colors cursor-pointer">Çıkış</button>
          }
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
        <div class="md:hidden border-t border-slate-100 bg-white px-4 py-3 flex flex-col gap-1 text-sm text-slate-600">
          <a routerLink="/urunler" (click)="closeMenu()" routerLinkActive="text-brand-800 bg-brand-50" class="px-3 py-2.5 rounded-lg hover:bg-slate-50 transition-colors">Ürünler</a>
          @if (auth.isLoggedIn() && auth.currentRole() === 'Customer') {
            <a routerLink="/sepetim" (click)="closeMenu()" routerLinkActive="text-brand-800 bg-brand-50" class="px-3 py-2.5 rounded-lg hover:bg-slate-50 transition-colors">Sepetim</a>
            <a routerLink="/siparislerim" (click)="closeMenu()" routerLinkActive="text-brand-800 bg-brand-50" class="px-3 py-2.5 rounded-lg hover:bg-slate-50 transition-colors">Siparişlerim</a>
            <a routerLink="/profilim" (click)="closeMenu()" routerLinkActive="text-brand-800 bg-brand-50" class="px-3 py-2.5 rounded-lg hover:bg-slate-50 transition-colors">Profilim</a>
          }
          @if (auth.isLoggedIn() && auth.currentRole() === 'Seller') {
            <a routerLink="/urunlerim" (click)="closeMenu()" routerLinkActive="text-brand-800 bg-brand-50" class="px-3 py-2.5 rounded-lg hover:bg-slate-50 transition-colors">Ürünlerim</a>
          }
          @if (auth.isLoggedIn() && auth.currentRole() === 'Admin') {
            <a routerLink="/admin" (click)="closeMenu()" routerLinkActive="text-brand-800 bg-brand-50" class="px-3 py-2.5 rounded-lg hover:bg-slate-50 transition-colors">Admin Panel</a>
          }
          @if (!auth.isLoggedIn()) {
            <a routerLink="/satici-ol" (click)="closeMenu()" routerLinkActive="text-brand-800 bg-brand-50" class="px-3 py-2.5 rounded-lg hover:bg-slate-50 transition-colors">Satıcı mısın?</a>
            <a routerLink="/giris" (click)="closeMenu()" routerLinkActive="text-brand-800 bg-brand-50" class="px-3 py-2.5 rounded-lg hover:bg-slate-50 transition-colors">Giriş Yap</a>
            <a routerLink="/kayit" (click)="closeMenu()" class="mt-1 px-3 py-2.5 bg-brand-700 text-white text-center font-medium rounded-lg hover:bg-brand-800 transition-colors">Kayıt Ol</a>
          } @else {
            <button (click)="logout()" class="px-3 py-2.5 rounded-lg text-left hover:bg-slate-50 transition-colors cursor-pointer">Çıkış</button>
          }
        </div>
      }
    </nav>
  `,
})
export class NavbarComponent {
  auth = inject(AuthService);
  menuOpen = signal(false);

  toggleMenu(): void { this.menuOpen.update(v => !v); }
  closeMenu(): void { this.menuOpen.set(false); }

  logout(): void {
    this.closeMenu();
    this.auth.logout();
  }
}
