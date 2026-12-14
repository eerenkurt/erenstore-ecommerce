import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Order, PAYMENT_STATUS_LABELS } from '../../../core/models/order.model';
import { OrderService } from '../../../core/services/order.service';
import { ToastService } from '../../../core/services/toast.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { OrderStatusBadgeComponent } from '../../../shared/components/order-status-badge/order-status-badge.component';
import { ProductImageComponent } from '../../../shared/components/product-image/product-image.component';
import { PricePipe } from '../../../shared/pipes/price.pipe';
import { TrDatePipe } from '../../../shared/pipes/tr-date.pipe';

@Component({
  selector: 'app-my-orders',
  imports: [RouterLink, EmptyStateComponent, OrderStatusBadgeComponent, ProductImageComponent, PricePipe, TrDatePipe],
  template: `
    <div class="page max-w-3xl">
      <h1 class="page-title mb-8">Siparişlerim</h1>
      <div class="space-y-5">
        @for (order of orders(); track order.id) {
          <article class="card">
            <header class="p-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p class="text-sm font-medium text-slate-900">Sipariş #{{ order.id }}</p>
                <p class="mt-0.5 text-xs text-slate-400">{{ order.createdDate | trDate }} · {{ paymentLabels[order.paymentStatus] }}</p>
              </div>
              <p class="text-base font-semibold text-slate-900">{{ order.totalAmount | price }}</p>
            </header>
            @for (item of order.orderItems; track item.id) {
              <div class="px-5 py-4 border-t border-slate-100 flex items-center gap-4">
                <app-product-image class="w-14 rounded-lg shrink-0" [url]="item.imageUrl" [name]="item.productName" />
                <div class="flex-1 min-w-0">
                  <a [routerLink]="['/urun', item.productId]" class="text-sm text-slate-900 hover:text-brand-700">{{ item.productName }}</a>
                  <p class="mt-0.5 text-xs text-slate-400">{{ item.storeName }} · {{ item.quantity }} adet · {{ item.price * item.quantity | price }}</p>
                </div>
                <app-order-status-badge [status]="item.status" />
              </div>
            }
            <p class="px-5 py-4 border-t border-slate-100 text-xs text-slate-500">
              Teslimat: {{ order.recipientName }}, {{ order.addressLine }}, {{ order.district }}/{{ order.city }}
            </p>
          </article>
        } @empty {
          @if (orders()) {
            <app-empty-state icon="order" title="Henüz siparişiniz yok" subtitle="İlk siparişinizi verdiğinizde burada listelenecek."
              ctaLabel="Alışverişe Başla" ctaLink="/urunler" />
          } @else {
            <div class="skeleton h-40"></div>
            <div class="skeleton h-40"></div>
          }
        }
      </div>
    </div>
  `,
})
export class MyOrdersComponent {
  orders = signal<Order[] | null>(null);
  readonly paymentLabels = PAYMENT_STATUS_LABELS;

  constructor() {
    const toast = inject(ToastService);
    inject(OrderService).getMine().subscribe({
      next: orders => this.orders.set(orders),
      error: error => {
        this.orders.set([]);
        toast.error(error);
      },
    });
  }
}
