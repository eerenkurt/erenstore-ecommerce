import { Routes } from '@angular/router';
import { SellerOrdersComponent } from './seller-orders/seller-orders.component';
import { SellerPanelComponent } from './seller-panel.component';
import { SellerProductsComponent } from './seller-products/seller-products.component';

export const sellerRoutes: Routes = [
  {
    path: '',
    component: SellerPanelComponent,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'urunler' },
      { path: 'urunler', component: SellerProductsComponent },
      { path: 'siparisler', component: SellerOrdersComponent },
    ],
  },
];
