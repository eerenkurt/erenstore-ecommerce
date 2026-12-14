import { Component, computed, inject, signal } from '@angular/core';
import { Product } from '../../core/models/product.model';
import { FavoriteService } from '../../core/services/favorite.service';
import { ToastService } from '../../core/services/toast.service';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { ProductGridComponent } from '../../shared/components/product-grid/product-grid.component';

@Component({
  selector: 'app-favorites',
  imports: [EmptyStateComponent, ProductGridComponent],
  template: `
    <div class="page">
      <h1 class="page-title mb-8">Favorilerim</h1>
      @if (visible()?.length === 0) {
        <app-empty-state icon="heart" title="Favori ürününüz yok" subtitle="Beğendiğiniz ürünlerin kalbine dokunun, burada toplansın."
          ctaLabel="Ürünlere Göz At" ctaLink="/urunler" />
      } @else {
        <app-product-grid [products]="visible()" />
      }
    </div>
  `,
})
export class FavoritesComponent {
  private favorites = inject(FavoriteService);
  private toast = inject(ToastService);
  private products = signal<Product[] | null>(null);

  // kalbi kaldırılan ürün listeden hemen düşer
  visible = computed(() => this.products()?.filter(p => this.favorites.ids().has(p.id)) ?? null);

  constructor() {
    this.favorites.getAll().subscribe({
      next: products => this.products.set(products),
      error: error => {
        this.products.set([]);
        this.toast.error(error);
      },
    });
  }
}
