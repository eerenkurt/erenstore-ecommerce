import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SELLER_STATUS_LABELS, Seller, SellerStatus } from '../../core/models/seller.model';
import { SellerService } from '../../core/services/seller.service';
import { PanelShellComponent } from '../../shared/components/panel-shell/panel-shell.component';

@Component({
  selector: 'app-seller-panel',
  imports: [RouterLink, PanelShellComponent],
  template: `
    @if (seller(); as s) {
      <div class="max-w-5xl mx-auto px-4 sm:px-6 pt-10">
        @if (s.status === approved) {
          <a [routerLink]="['/magaza', s.id]" class="link text-xs">{{ s.storeName }} sayfasını gör</a>
        } @else {
          <p class="info-note">Mağazanızın durumu: {{ statusLabels[s.status] }}. Ürünleriniz şu an sitede listelenmiyor.</p>
        }
      </div>
    }
    <app-panel-shell class="block -mt-8" heading="Mağazam" [tabs]="tabs" />
  `,
})
export class SellerPanelComponent {
  readonly approved = SellerStatus.Approved;
  readonly statusLabels = SELLER_STATUS_LABELS;
  readonly tabs = [
    { label: 'Ürünler', path: '/satici/urunler' },
    { label: 'Siparişler', path: '/satici/siparisler' },
  ];

  seller = signal<Seller | null>(null);

  constructor() {
    inject(SellerService).getMine().subscribe({ next: seller => this.seller.set(seller), error: () => undefined });
  }
}
