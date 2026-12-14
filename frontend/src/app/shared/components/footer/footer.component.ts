import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  template: `
    <footer class="border-t border-slate-200 bg-white">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-8">
          <div>
            <a routerLink="/" class="inline-flex items-baseline text-sm font-semibold tracking-tight">
              <span class="text-slate-900">Eren</span><span class="text-brand-700">Store</span><span class="ml-1 w-1 h-1 rounded-full bg-brand-600 self-center"></span>
            </a>
            <p class="mt-3 text-xs text-slate-400 max-w-xs leading-relaxed">
              Aradığınız her şey, sade bir alışveriş deneyimiyle.
            </p>
          </div>
          <div class="flex gap-16">
            <div>
              <p class="text-xs font-medium text-slate-900 mb-3">Alışveriş</p>
              <ul class="space-y-2 text-xs text-slate-500">
                <li><a routerLink="/urunler" class="hover:text-brand-700 transition-colors">Ürünler</a></li>
                <li><a routerLink="/favorilerim" class="hover:text-brand-700 transition-colors">Favorilerim</a></li>
                <li><a routerLink="/sepetim" class="hover:text-brand-700 transition-colors">Sepetim</a></li>
                <li><a routerLink="/siparislerim" class="hover:text-brand-700 transition-colors">Siparişlerim</a></li>
              </ul>
            </div>
            <div>
              <p class="text-xs font-medium text-slate-900 mb-3">ErenStore</p>
              <ul class="space-y-2 text-xs text-slate-500">
                <li><a routerLink="/satici-ol" class="hover:text-brand-700 transition-colors">Satıcı Ol</a></li>
                <li><a routerLink="/hakkimizda" class="hover:text-brand-700 transition-colors">Hakkımızda</a></li>
                <li><a routerLink="/kullanim-kosullari" class="hover:text-brand-700 transition-colors">Kullanım Koşulları</a></li>
                <li><a routerLink="/gizlilik" class="hover:text-brand-700 transition-colors">Gizlilik</a></li>
              </ul>
            </div>
          </div>
        </div>
        <div class="mt-10 pt-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <p class="text-xs text-slate-400">© {{ year }} ErenStore. Tüm hakları saklıdır.</p>
          <p class="text-xs text-slate-400">Kişisel öğrenme projesidir.</p>
        </div>
      </div>
    </footer>
  `,
})
export class FooterComponent {
  readonly year = new Date().getFullYear();
}
