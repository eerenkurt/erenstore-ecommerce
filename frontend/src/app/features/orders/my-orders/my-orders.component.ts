import { Component, inject, signal, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { OrderService } from '../../../core/services/order.service';
import {
  Order,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_CLASSES,
  PAYMENT_STATUS_LABELS,
  PAYMENT_STATUS_CLASSES,
} from '../../../core/models/order.model';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-my-orders',
  standalone: true,
  imports: [EmptyStateComponent],
  template: `
    <div class="max-w-3xl mx-auto px-6 py-12">
      <h1 class="text-2xl font-semibold text-slate-900 mb-8">Siparişlerim</h1>
      @if (successMessage()) {
        <div class="mb-6 p-4 bg-brand-50 border border-brand-100 rounded-xl text-sm text-brand-900">
          {{ successMessage() }}
        </div>
      }
      @if (loading()) {
        <div class="space-y-4">
          @for (i of [1,2]; track i) {
            <div class="animate-pulse border border-slate-100 rounded-xl p-5 space-y-3">
              <div class="h-4 bg-slate-100 rounded w-1/3"></div>
              <div class="h-3 bg-slate-100 rounded w-1/4"></div>
            </div>
          }
        </div>
      } @else if (orders().length === 0) {
        <app-empty-state icon="order"
          title="Henüz siparişiniz yok"
          subtitle="İlk siparişinizi verdiğinizde burada listelenecek."
          ctaLabel="Alışverişe Başla" ctaLink="/urunler" />
      } @else {
        <div class="space-y-4">
          @for (order of orders(); track order.id) {
            <div class="border border-slate-100 rounded-xl overflow-hidden">
              <div class="px-5 py-4 flex items-center justify-between">
                <div>
                  <p class="text-sm font-medium text-slate-900">Sipariş #{{ order.id }}</p>
                  <p class="text-xs text-slate-400 mt-0.5">{{ formatDate(order.createdDate) }}</p>
                </div>
                <div class="flex items-center gap-4">
                  <span class="text-sm font-semibold text-slate-900">{{ formatPrice(order.totalAmount) }}</span>
                  <span [class]="paymentClass(order.paymentStatus)" class="text-xs font-medium px-2.5 py-1 rounded-full">{{ paymentLabel(order.paymentStatus) }}</span>
                  <span [class]="statusClass(order.status)" class="text-xs font-medium px-2.5 py-1 rounded-full">{{ statusLabel(order.status) }}</span>
                </div>
              </div>
              @if (order.addressLine) {
                <div class="border-t border-slate-50 px-5 py-3">
                  <p class="text-xs text-slate-400">Teslimat Adresi</p>
                  <p class="text-xs text-slate-600 mt-0.5">{{ order.addressLine }}, {{ order.district }}/{{ order.city }}</p>
                </div>
              }
              <div class="border-t border-slate-50 px-5 py-3 space-y-1.5">
                @for (item of order.orderItems; track item.id) {
                  <div class="flex items-center justify-between text-xs text-slate-500">
                    <span>{{ item.productName }} <span class="text-slate-400">x{{ item.quantity }}</span></span>
                    <span>{{ formatPrice(item.price * item.quantity) }}</span>
                  </div>
                }
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class MyOrdersComponent implements OnInit {
  orders = signal<Order[]>([]);
  loading = signal(true);
  successMessage = signal('');

  private orderService = inject(OrderService);

  constructor() {
    const router = inject(Router);
    if (router.getCurrentNavigation()?.extras.state?.['orderPlaced']) {
      this.successMessage.set('Siparişiniz başarıyla alındı!');
      setTimeout(() => this.successMessage.set(''), 4000);
    }
  }

  ngOnInit(): void {
    this.orderService.getMyOrders().subscribe({
      next: (data) => { this.orders.set(data); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  statusLabel(status: number): string { return ORDER_STATUS_LABELS[status] ?? 'Bilinmiyor'; }
  statusClass(status: number): string { return ORDER_STATUS_CLASSES[status] ?? 'bg-slate-100 text-slate-500'; }
  paymentLabel(status: number): string { return PAYMENT_STATUS_LABELS[status] ?? 'Bilinmiyor'; }
  paymentClass(status: number): string { return PAYMENT_STATUS_CLASSES[status] ?? 'bg-slate-100 text-slate-500'; }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(price);
  }

  formatDate(d: string): string {
    return new Date(d).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
  }
}
