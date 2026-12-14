import { Component, input } from '@angular/core';
import { Cart } from '../../../core/models/cart.model';
import { PricePipe } from '../../../shared/pipes/price.pipe';

@Component({
  selector: 'app-order-summary',
  imports: [PricePipe],
  host: { class: 'card block p-5' },
  template: `
    <h2 class="text-sm font-medium text-slate-900 mb-3">Sipariş Özeti</h2>
    @for (item of cart().items; track item.id) {
      <div class="flex justify-between gap-4 py-1 text-xs text-slate-500">
        <span>{{ item.productName }} <span class="text-slate-400">x{{ item.quantity }}</span></span>
        <span class="whitespace-nowrap">{{ item.lineTotal | price }}</span>
      </div>
    }
    <div class="mt-3 pt-3 border-t border-slate-200 flex justify-between items-center">
      <span class="text-sm text-slate-500">Toplam</span>
      <span class="text-base font-semibold text-slate-900">{{ cart().totalAmount | price }}</span>
    </div>
  `,
})
export class OrderSummaryComponent {
  cart = input.required<Cart>();
}
