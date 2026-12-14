import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../../../core/models/product.model';
import { ShoppingService } from '../../../core/services/shopping.service';
import { PricePipe } from '../../pipes/price.pipe';
import { FavoriteButtonComponent } from '../favorite-button/favorite-button.component';
import { ProductImageComponent } from '../product-image/product-image.component';
import { RatingStarsComponent } from '../rating-stars/rating-stars.component';

@Component({
  selector: 'app-product-card',
  imports: [RouterLink, PricePipe, FavoriteButtonComponent, ProductImageComponent, RatingStarsComponent],
  host: { class: 'relative flex flex-col border border-slate-200 rounded-xl overflow-hidden bg-white hover:border-slate-300 transition-colors' },
  template: `
    <a [routerLink]="['/urun', product().id]" class="flex-1">
      <app-product-image [url]="product().imageUrls[0]" [name]="product().name" />
      <div class="p-4 pb-3">
        <p class="text-xs text-slate-400 truncate">{{ product().storeName }}</p>
        <h3 class="mt-1 text-sm font-medium text-slate-900 leading-snug line-clamp-2">{{ product().name }}</h3>
        <!-- yorum olmasa da satır yüksekliği korunur, kartlar hizalı kalır -->
        <p class="mt-1.5 h-4 flex items-center gap-1.5 text-xs text-slate-400">
          @if (product().ratingCount > 0) {
            <app-rating-stars [value]="product().ratingAverage" /> ({{ product().ratingCount }})
          }
        </p>
        <p class="mt-2 text-base font-semibold text-slate-900">{{ product().price | price }}</p>
      </div>
    </a>
    <app-favorite-button [productId]="product().id" class="absolute top-3 right-3" />
    <div class="px-4 pb-4">
      <button type="button" class="btn-secondary btn-small w-full" [disabled]="product().stock === 0" (click)="shopping.addToCart(product().id)">
        {{ product().stock > 0 ? 'Sepete Ekle' : 'Tükendi' }}
      </button>
    </div>
  `,
})
export class ProductCardComponent {
  product = input.required<Product>();
  shopping = inject(ShoppingService);
}
