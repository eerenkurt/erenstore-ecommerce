import { Component, input } from '@angular/core';
import { ORDER_STATUS_CLASSES, ORDER_STATUS_LABELS, OrderStatus } from '../../../core/models/order.model';

@Component({
  selector: 'app-order-status-badge',
  template: `<span class="badge" [class]="classes[status()]">{{ labels[status()] }}</span>`,
})
export class OrderStatusBadgeComponent {
  status = input.required<OrderStatus>();
  readonly labels = ORDER_STATUS_LABELS;
  readonly classes = ORDER_STATUS_CLASSES;
}
