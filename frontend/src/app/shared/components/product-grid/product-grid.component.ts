import { Component, input } from '@angular/core';
import { Product } from '../../../core/models/product.model';
import { ProductCardComponent } from '../product-card/product-card.component';

@Component({
  selector: 'app-product-grid',
  imports: [ProductCardComponent],
  template: `
    <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
      @if (products(); as list) {
        @for (product of list; track product.id) {
          <app-product-card [product]="product" />
        }
      } @else {
        @for (placeholder of [1, 2, 3, 4, 5, 6, 7, 8]; track placeholder) {
          <div class="skeleton h-80"></div>
        }
      }
    </div>
  `,
})
export class ProductGridComponent {
  // null: yükleniyor
  products = input.required<Product[] | null>();
}
