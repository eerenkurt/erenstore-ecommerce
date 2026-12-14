import { Component, inject, signal } from '@angular/core';
import { Order, OrderStatus } from '../../../core/models/order.model';
import { OrderService } from '../../../core/services/order.service';
import { ToastService } from '../../../core/services/toast.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { OrderStatusBadgeComponent } from '../../../shared/components/order-status-badge/order-status-badge.component';
import { OrderStatusSelectComponent } from '../../../shared/components/order-status-select/order-status-select.component';
import { ProductImageComponent } from '../../../shared/components/product-image/product-image.component';
import { PricePipe } from '../../../shared/pipes/price.pipe';
import { TrDatePipe } from '../../../shared/pipes/tr-date.pipe';

@Component({
  selector: 'app-seller-orders',
  imports: [EmptyStateComponent, OrderStatusBadgeComponent, OrderStatusSelectComponent, ProductImageComponent, PricePipe, TrDatePipe],
  template: `
    <div class="space-y-5">
      @for (order of orders(); track order.id) {
        <article class="card">
          <header class="p-5">
            <p class="text-sm font-medium text-slate-900">Sipariş #{{ order.id }} <span class="font-normal text-slate-400">· {{ order.createdDate | trDate }}</span></p>
            <p class="mt-1 text-xs text-slate-500">{{ order.recipientName }}, {{ order.phoneNumber }} · {{ order.addressLine }}, {{ order.district }}/{{ order.city }}</p>
          </header>
          @for (item of order.orderItems; track item.id) {
            <div class="px-5 py-4 border-t border-slate-100 flex flex-wrap items-center gap-4">
              <app-product-image class="w-12 rounded-lg shrink-0" [url]="item.imageUrl" [name]="item.productName" />
              <div class="flex-1 min-w-40">
                <p class="text-sm text-slate-900">{{ item.productName }}</p>
                <p class="mt-0.5 text-xs text-slate-400">{{ item.quantity }} adet · {{ item.price * item.quantity | price }}</p>
              </div>
              <app-order-status-badge [status]="item.status" />
              <app-order-status-select [status]="item.status" (statusChange)="updateStatus(item.id, $event)" />
            </div>
          }
        </article>
      } @empty {
        @if (orders()) {
          <app-empty-state icon="order" title="Henüz sipariş almadınız" subtitle="Ürünleriniz satıldığında siparişler burada görünecek." />
        } @else {
          <div class="skeleton h-40"></div>
        }
      }
    </div>
  `,
})
export class SellerOrdersComponent {
  private orderService = inject(OrderService);
  private toast = inject(ToastService);
  orders = signal<Order[] | null>(null);

  constructor() {
    this.load();
  }

  updateStatus(itemId: number, status: OrderStatus): void {
    this.orderService.updateItemStatus(itemId, status).subscribe({
      next: () => {
        this.toast.show('Sipariş durumu güncellendi.');
        this.load();
      },
      error: error => this.toast.error(error),
    });
  }

  private load(): void {
    this.orderService.getForSeller().subscribe({
      next: orders => this.orders.set(orders),
      error: error => {
        this.orders.set([]);
        this.toast.error(error);
      },
    });
  }
}
