import { Component, inject, signal, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { AuthService } from '../../core/services/auth.service';
import { Cart, CartItem } from '../../core/models/cart.model';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [EmptyStateComponent],
  template: `
    <div class="max-w-2xl mx-auto px-6 py-12">
      <h1 class="text-2xl font-semibold text-slate-900 mb-8">Sepetim</h1>
      @if (!auth.isLoggedIn()) {
        <app-empty-state icon="cart"
          title="Sepetiniz boş"
          subtitle="Alışverişe başlamak ve sepetinizi görmek için giriş yapın."
          ctaLabel="Giriş Yap" ctaLink="/giris" />
      } @else if (auth.currentRole() !== 'Customer') {
        <app-empty-state icon="cart"
          title="Sepet kullanılamıyor"
          subtitle="Sepet yalnızca müşteri hesaplarında kullanılabilir." />
      } @else if (loading()) {
        <div class="space-y-3">
          @for (i of [1,2,3]; track i) {
            <div class="animate-pulse flex items-center gap-4 p-4 border border-slate-100 rounded-xl">
              <div class="w-12 h-12 bg-slate-100 rounded-lg"></div>
              <div class="flex-1 space-y-2">
                <div class="h-4 bg-slate-100 rounded w-2/3"></div>
                <div class="h-3 bg-slate-100 rounded w-1/3"></div>
              </div>
            </div>
          }
        </div>
      } @else if (!cart() || cart()!.items.length === 0) {
        <app-empty-state icon="cart"
          title="Sepetiniz boş"
          subtitle="Beğendiğiniz ürünleri sepete ekleyin, burada görünsün."
          ctaLabel="Alışverişe Başla" ctaLink="/urunler" />
      } @else {
        <div class="space-y-2 mb-6">
          @for (item of cart()!.items; track item.id) {
            <div class="flex items-center gap-4 p-4 border border-slate-100 rounded-xl hover:bg-slate-50 transition-colors">
              <div class="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <span class="text-lg font-light text-slate-300 uppercase">{{ item.productName.charAt(0) }}</span>
              </div>
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-slate-900 truncate">{{ item.productName }}</p>
                <p class="text-xs text-slate-400">{{ formatPrice(item.unitPrice) }} / adet</p>
              </div>
              <div class="flex items-center border border-slate-200 rounded-lg overflow-hidden flex-shrink-0">
                <button (click)="updateQty(item, item.quantity - 1)" class="px-2.5 py-1.5 text-slate-500 hover:bg-slate-100 transition-colors text-xs">-</button>
                <span class="px-3 py-1.5 text-xs font-medium text-slate-900 border-x border-slate-200">{{ item.quantity }}</span>
                <button (click)="updateQty(item, item.quantity + 1)" class="px-2.5 py-1.5 text-slate-500 hover:bg-slate-100 transition-colors text-xs">+</button>
              </div>
              <p class="text-sm font-semibold text-slate-900 w-20 text-right flex-shrink-0">{{ formatPrice(item.lineTotal) }}</p>
              <button (click)="removeItem(item.id)" class="text-slate-300 hover:text-red-400 transition-colors text-sm flex-shrink-0">x</button>
            </div>
          }
        </div>
        <div class="border-t border-slate-100 pt-6">
          <div class="flex items-center justify-between mb-6">
            <span class="text-sm text-slate-500">Toplam</span>
            <span class="text-xl font-semibold text-slate-900">{{ formatPrice(cart()!.totalAmount) }}</span>
          </div>
          <button (click)="goToCheckout()"
            class="w-full py-3 bg-brand-700 text-white text-sm font-medium rounded-xl hover:bg-brand-800 transition-colors">
            Sipariş Ver
          </button>
        </div>
      }
    </div>
  `,
})
export class CartComponent implements OnInit {
  cart = signal<Cart | null>(null);
  loading = signal(true);

  private cartService = inject(CartService);
  private router = inject(Router);
  auth = inject(AuthService);

  ngOnInit(): void {
    // Misafir veya müşteri olmayan kullanıcı için backend'e istek atma (401 döner)
    if (this.auth.isLoggedIn() && this.auth.currentRole() === 'Customer') {
      this.loadCart();
    } else {
      this.loading.set(false);
    }
  }

  loadCart(): void {
    this.loading.set(true);
    this.cartService.getCart().subscribe({
      next: (c) => { this.cart.set(c); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  updateQty(item: CartItem, qty: number): void {
    if (qty < 1) { this.removeItem(item.id); return; }
    this.cartService.updateItem(item.id, qty).subscribe({ next: () => this.loadCart() });
  }

  removeItem(id: number): void {
    this.cartService.removeItem(id).subscribe({ next: () => this.loadCart() });
  }

  goToCheckout(): void {
    this.router.navigate(['/odeme']);
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(price);
  }
}
