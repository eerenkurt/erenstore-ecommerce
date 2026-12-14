import { Component, inject } from '@angular/core';
import { Order, OrderStatus } from '../../../core/models/order.model';
import { OrderService } from '../../../core/services/order.service';
import { ToastService } from '../../../core/services/toast.service';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { OrderStatusBadgeComponent } from '../../../shared/components/order-status-badge/order-status-badge.component';
import { OrderStatusSelectComponent } from '../../../shared/components/order-status-select/order-status-select.component';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { PricePipe } from '../../../shared/pipes/price.pipe';
import { TrDatePipe } from '../../../shared/pipes/tr-date.pipe';
import { PagedList } from '../paged-list';

@Component({
  selector: 'app-admin-orders',
  imports: [EmptyStateComponent, OrderStatusBadgeComponent, OrderStatusSelectComponent, PaginationComponent, PricePipe, TrDatePipe],
  template: `
    @if (list.result(); as result) {
      @if (result.items.length === 0) {
        <app-empty-state icon="order" title="Henüz sipariş yok" subtitle="Müşteriler sipariş verdikçe burada görünecek." />
      } @else {
        <div class="table-wrap">
          <table>
            <thead><tr><th>Sipariş</th><th>Müşteri</th><th>Ürünler</th><th>Tarih</th><th class="text-right">Tutar</th><th>Durum</th><th></th></tr></thead>
            <tbody>
              @for (order of result.items; track order.id) {
                <tr>
                  <td class="font-medium text-slate-900">#{{ order.id }}</td>
                  <td>{{ order.customerName }}</td>
                  <td class="text-xs min-w-40">{{ summary(order) }}</td>
                  <td class="text-xs whitespace-nowrap">{{ order.createdDate | trDate }}</td>
                  <td class="text-right whitespace-nowrap font-medium text-slate-900">{{ order.totalAmount | price }}</td>
                  <td><app-order-status-badge [status]="order.status" /></td>
                  <td><app-order-status-select [status]="order.status" (statusChange)="updateStatus(order.id, $event)" /></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        <app-pagination [page]="result.pageNumber" [totalPages]="result.totalPages" (pageChange)="list.goToPage($event)" />
      }
    } @else {
      <div class="skeleton h-48"></div>
    }
  `,
})
export class AdminOrdersComponent {
  private orderService = inject(OrderService);
  private toast = inject(ToastService);

  list = new PagedList<Order>(request => this.orderService.getAll(request));

  summary(order: Order): string {
    return order.orderItems.map(item => `${item.productName} x${item.quantity}`).join(', ');
  }

  updateStatus(orderId: number, status: OrderStatus): void {
    this.orderService.updateStatus(orderId, status).subscribe({
      next: () => {
        this.toast.show('Sipariş durumu güncellendi.');
        this.list.load();
      },
      error: error => this.toast.error(error),
    });
  }
}
