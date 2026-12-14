import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { Cart } from '../../core/models/cart.model';
import { CartService } from '../../core/services/cart.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { ToastService } from '../../core/services/toast.service';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { ProductImageComponent } from '../../shared/components/product-image/product-image.component';
import { QuantityStepperComponent } from '../../shared/components/quantity-stepper/quantity-stepper.component';
import { PricePipe } from '../../shared/pipes/price.pipe';

@Component({
  selector: 'app-cart',
  imports: [RouterLink, EmptyStateComponent, ProductImageComponent, QuantityStepperComponent, PricePipe],
  template: `
    <div class="page max-w-3xl">
      <div class="mb-8 flex items-baseline justify-between">
        <h1 class="page-title">Sepetim</h1>
        @if (cart()?.items?.length) {
          <button type="button" class="link-danger" (click)="clear()">Sepeti boşalt</button>
        }
      </div>

      @if (cart(); as c) {
        @if (c.items.length === 0) {
          <app-empty-state icon="cart" title="Sepetiniz boş" subtitle="Beğendiğiniz ürünleri sepete ekleyin, burada görünsün."
            ctaLabel="Alışverişe Başla" ctaLink="/urunler" />
        } @else {
          @for (item of c.items; track item.id) {
            <div class="flex items-center gap-4 py-5 border-b border-slate-200">
              <a [routerLink]="['/urun', item.productId]" class="w-20 shrink-0">
                <app-product-image class="rounded-lg" [url]="item.imageUrl" [name]="item.productName" />
              </a>
              <div class="flex-1 min-w-0 sm:flex sm:items-center sm:gap-6">
                <div class="flex-1 min-w-0">
                  <a [routerLink]="['/urun', item.productId]" class="text-sm font-medium text-slate-900 hover:text-brand-700">{{ item.productName }}</a>
                  <p class="mt-0.5 text-xs text-slate-400">{{ item.unitPrice | price }} / adet</p>
                  @if (!item.isAvailable) {
                    <p class="mt-1 text-xs text-red-600">{{ item.stock > 0 ? 'Stokta yalnızca ' + item.stock + ' adet kaldı' : 'Bu ürün artık satışta değil' }}</p>
                  }
                </div>
                <app-quantity-stepper class="block mt-3 sm:mt-0" [value]="item.quantity" [max]="item.stock"
                  (valueChange)="run(cartService.updateItem(item.id, $event))" />
              </div>
              <div class="text-right shrink-0">
                <p class="text-sm font-semibold text-slate-900">{{ item.lineTotal | price }}</p>
                <button type="button" class="link-danger mt-2" (click)="run(cartService.removeItem(item.id))">Çıkar</button>
              </div>
            </div>
          }

          <div class="mt-8 flex items-center justify-between">
            <span class="text-sm text-slate-500">Toplam</span>
            <span class="text-2xl font-semibold text-slate-900">{{ c.totalAmount | price }}</span>
          </div>
          @if (hasUnavailable()) {
            <p class="error-note mt-6">Devam etmek için satışta olmayan ürünleri çıkarın ya da adedi azaltın.</p>
          } @else {
            <a routerLink="/odeme" class="btn-primary w-full mt-6">Ödemeye Geç</a>
          }
        }
      } @else if (failed()) {
        <app-empty-state icon="cart" title="Sepet yüklenemedi" subtitle="Sayfayı yenileyip tekrar deneyin." />
      } @else {
        <div class="space-y-3">
          <div class="skeleton h-24"></div>
          <div class="skeleton h-24"></div>
        </div>
      }
    </div>
  `,
})
export class CartComponent {
  cartService = inject(CartService);
  private confirm = inject(ConfirmService);
  private toast = inject(ToastService);

  cart = this.cartService.cart;
  failed = signal(false);
  hasUnavailable = computed(() => this.cart()?.items.some(item => !item.isAvailable) ?? false);

  constructor() {
    // fiyat ve stok bu arada değişmiş olabilir
    this.cartService.load().subscribe({ error: () => this.failed.set(true) });
  }

  run(change: Observable<Cart>): void {
    change.subscribe({ error: error => this.toast.error(error) });
  }

  async clear(): Promise<void> {
    if (await this.confirm.ask('Sepet boşaltılsın mı?', 'Sepetteki bütün ürünler çıkarılacak.', 'Boşalt')) {
      this.run(this.cartService.clear());
    }
  }
}
