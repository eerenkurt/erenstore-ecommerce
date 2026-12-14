import { Component, computed, inject, input } from '@angular/core';
import { FavoriteService } from '../../../core/services/favorite.service';
import { ShoppingService } from '../../../core/services/shopping.service';

@Component({
  selector: 'app-favorite-button',
  template: `
    <button type="button" (click)="shopping.toggleFavorite(productId())"
      [attr.aria-pressed]="isFavorite()" [attr.aria-label]="isFavorite() ? 'Favorilerden çıkar' : 'Favorilere ekle'"
      class="w-9 h-9 flex items-center justify-center rounded-full border border-slate-200 bg-white transition-colors cursor-pointer"
      [class]="isFavorite() ? 'text-brand-700' : 'text-slate-400 hover:text-slate-700'">
      <svg class="w-4.5 h-4.5" [attr.fill]="isFavorite() ? 'currentColor' : 'none'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8">
        <path stroke-linecap="round" stroke-linejoin="round" d="M12 20.5s-7.5-4.6-9.2-9.2C1.6 7.9 3.7 4.8 7 4.8c2.1 0 3.9 1.1 5 2.9 1.1-1.8 2.9-2.9 5-2.9 3.3 0 5.4 3.1 4.2 6.5-1.7 4.6-9.2 9.2-9.2 9.2z" />
      </svg>
    </button>
  `,
})
export class FavoriteButtonComponent {
  productId = input.required<number>();
  shopping = inject(ShoppingService);
  private favorites = inject(FavoriteService);

  isFavorite = computed(() => this.favorites.ids().has(this.productId()));
}
