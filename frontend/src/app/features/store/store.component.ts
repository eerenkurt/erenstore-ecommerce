import { Component, effect, inject, input, numberAttribute, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { PagedResult } from '../../core/models/common.model';
import { Product } from '../../core/models/product.model';
import { Store } from '../../core/models/seller.model';
import { ProductService } from '../../core/services/product.service';
import { SellerService } from '../../core/services/seller.service';
import { ToastService } from '../../core/services/toast.service';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { PaginationComponent } from '../../shared/components/pagination/pagination.component';
import { ProductGridComponent } from '../../shared/components/product-grid/product-grid.component';
import { TrDatePipe } from '../../shared/pipes/tr-date.pipe';

@Component({
  selector: 'app-store',
  imports: [EmptyStateComponent, PaginationComponent, ProductGridComponent, TrDatePipe],
  template: `
    <div class="page">
      @if (notFound()) {
        <app-empty-state icon="box" title="Mağaza bulunamadı" subtitle="Bu mağaza kapanmış olabilir." ctaLabel="Ürünlere Dön" ctaLink="/urunler" />
      } @else {
        @if (store(); as s) {
          <header class="mb-8 pb-8 border-b border-slate-200">
            <h1 class="page-title">{{ s.storeName }}</h1>
            <p class="mt-2 text-sm text-slate-500">
              {{ s.createdDate | trDate }} tarihinden beri ErenStore'da · {{ products()?.totalCount ?? 0 }} ürün
              @if (s.supportLine) { · Destek hattı: {{ s.supportLine }} }
            </p>
          </header>
        }
        @if (products()?.totalCount === 0) {
          <app-empty-state icon="box" title="Bu mağazada henüz ürün yok" />
        } @else {
          <app-product-grid [products]="products()?.items ?? null" />
          <app-pagination [page]="products()?.pageNumber ?? 1" [totalPages]="products()?.totalPages ?? 1" (pageChange)="loadProducts($event)" />
        }
      }
    </div>
  `,
})
export class StoreComponent {
  id = input.required({ transform: numberAttribute });

  private sellerService = inject(SellerService);
  private productService = inject(ProductService);
  private toast = inject(ToastService);
  private title = inject(Title);

  store = signal<Store | null>(null);
  products = signal<PagedResult<Product> | null>(null);
  notFound = signal(false);

  constructor() {
    effect(() => {
      this.sellerService.getStore(this.id()).subscribe({
        next: store => {
          this.store.set(store);
          this.title.setTitle(`${store.storeName} | ErenStore`);
        },
        error: () => this.notFound.set(true),
      });
      this.loadProducts(1);
    });
  }

  loadProducts(pageNumber: number): void {
    this.productService.getAll({ sellerId: this.id(), pageNumber, pageSize: 12 }).subscribe({
      next: result => {
        this.products.set(result);
        window.scrollTo({ top: 0 });
      },
      error: error => this.toast.error(error),
    });
  }
}
