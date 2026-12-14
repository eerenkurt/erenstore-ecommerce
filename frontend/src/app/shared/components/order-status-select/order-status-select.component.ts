import { Component, computed, inject, input, output } from '@angular/core';
import { ORDER_STATUS_LABELS, OrderStatus, nextStatuses } from '../../../core/models/order.model';
import { ConfirmService } from '../../../core/services/confirm.service';

// satıcı ve yönetici durumu buradan ilerletir; gidilebilecek durum kalmadıysa hiç görünmez
@Component({
  selector: 'app-order-status-select',
  template: `
    @if (options().length > 0) {
      <select #select class="field w-auto py-1.5 text-xs" aria-label="Durumu değiştir" (change)="choose(select)">
        <option value="">Durumu değiştir</option>
        @for (status of options(); track status) {
          <option [value]="status">{{ labels[status] }}</option>
        }
      </select>
    }
  `,
})
export class OrderStatusSelectComponent {
  status = input.required<OrderStatus>();
  statusChange = output<OrderStatus>();

  readonly labels = ORDER_STATUS_LABELS;
  options = computed(() => nextStatuses(this.status()));

  private confirm = inject(ConfirmService);

  async choose(select: HTMLSelectElement): Promise<void> {
    const status = Number(select.value) as OrderStatus;
    select.value = '';
    if (!status) return;

    const confirmed =
      status !== OrderStatus.Cancelled ||
      (await this.confirm.ask('Sipariş iptal edilsin mi?', 'Ürünler stoğa geri eklenir. Bu işlem geri alınamaz.', 'İptal Et'));
    if (confirmed) this.statusChange.emit(status);
  }
}
