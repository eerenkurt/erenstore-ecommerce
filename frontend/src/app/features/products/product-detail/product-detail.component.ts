import { Component, effect, inject, input, numberAttribute, signal } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { Product } from '../../../core/models/product.model';
import { ProductService } from '../../../core/services/product.service';
import { ShoppingService } from '../../../core/services/shopping.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { FavoriteButtonComponent } from '../../../shared/components/favorite-button/favorite-button.component';
import { QuantityStepperComponent } from '../../../shared/components/quantity-stepper/quantity-stepper.component';
import { RatingStarsComponent } from '../../../shared/components/rating-stars/rating-stars.component';
import { PricePipe } from '../../../shared/pipes/price.pipe';
import { ProductGalleryComponent } from '../product-gallery/product-gallery.component';
import { ProductReviewsComponent } from '../product-reviews/product-reviews.component';

@Component({
  selector: 'app-product-detail',
  imports: [
    RouterLink, PricePipe, EmptyStateComponent, FavoriteButtonComponent, QuantityStepperComponent,
    RatingStarsComponent, ProductGalleryComponent, ProductReviewsComponent,
  ],
  template: `
    <div class="page max-w-5xl">
      @if (product(); as p) {
        <div class="grid md:grid-cols-2 gap-8 lg:gap-14">
          <app-product-gallery [urls]="p.imageUrls" [name]="p.name" />

          <div class="md:py-4">
            <a routerLink="/urunler" [queryParams]="{ categoryId: p.categoryId }" class="link text-xs">{{ p.categoryName }}</a>
            <h1 class="mt-2 text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">{{ p.name }}</h1>
            <div class="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
              <a [routerLink]="['/magaza', p.sellerId]" class="hover:text-slate-900 transition-colors">{{ p.storeName }}</a>
              @if (p.ratingCount > 0) {
                <span class="flex items-center gap-1.5"><app-rating-stars [value]="p.ratingAverage" /> {{ p.ratingAverage.toFixed(1) }} ({{ p.ratingCount }} yorum)</span>
              }
            </div>

            <p class="mt-6 text-3xl font-semibold text-slate-900">{{ p.price | price }}</p>
            <p class="mt-1 text-sm" [class]="p.stock > 0 ? 'text-slate-500' : 'text-red-600'">
              {{ p.stock > 0 ? p.stock + ' adet stokta' : 'Tükendi' }}
            </p>

            <div class="mt-6 flex items-center gap-3">
              @if (p.stock > 0) {
                <app-quantity-stepper [value]="quantity()" [max]="p.stock" (valueChange)="quantity.set($event)" />
                <button type="button" class="btn-primary flex-1" (click)="shopping.addToCart(p.id, quantity())">Sepete Ekle</button>
              }
              <app-favorite-button [productId]="p.id" />
            </div>

            @if (p.description) {
              <p class="mt-8 text-sm text-slate-600 leading-relaxed whitespace-pre-line">{{ p.description }}</p>
            }
            <div class="mt-6 flex flex-wrap gap-2">
              @for (tag of p.tags; track tag) {
                <a routerLink="/urunler" [queryParams]="{ tag: tag }" class="chip">{{ tag }}</a>
              }
            </div>
          </div>
        </div>

        <app-product-reviews class="block mt-16" [productId]="p.id" (changed)="load(p.id)" />
      } @else if (notFound()) {
        <app-empty-state icon="search" title="Ürün bulunamadı" subtitle="Aradığınız ürün satıştan kaldırılmış olabilir."
          ctaLabel="Ürünlere Dön" ctaLink="/urunler" />
      } @else {
        <div class="grid md:grid-cols-2 gap-14">
          <div class="skeleton aspect-square"></div>
          <div class="skeleton h-64"></div>
        </div>
      }
    </div>
  `,
})
export class ProductDetailComponent {
  id = input.required({ transform: numberAttribute });

  shopping = inject(ShoppingService);
  private productService = inject(ProductService);
  private title = inject(Title);
  private meta = inject(Meta);

  product = signal<Product | null>(null);
  notFound = signal(false);
  quantity = signal(1);

  constructor() {
    effect(() => {
      this.quantity.set(1);
      this.product.set(null);
      this.notFound.set(false);
      this.load(this.id());
    });
  }

  load(id: number): void {
    this.productService.getById(id).subscribe({
      next: product => {
        this.product.set(product);
        this.title.setTitle(`${product.name} | ErenStore`);
        this.meta.updateTag({ name: 'description', content: product.description || product.name });
      },
      error: () => this.notFound.set(true),
    });
  }
}
