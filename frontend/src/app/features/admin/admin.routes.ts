import { Routes } from '@angular/router';
import { AdminAuditLogsComponent } from './admin-audit-logs/admin-audit-logs.component';
import { AdminCategoriesComponent } from './admin-categories/admin-categories.component';
import { AdminLoginHistoriesComponent } from './admin-login-histories/admin-login-histories.component';
import { AdminOrdersComponent } from './admin-orders/admin-orders.component';
import { AdminPanelComponent } from './admin-panel.component';
import { AdminSellersComponent } from './admin-sellers/admin-sellers.component';
import { AdminUsersComponent } from './admin-users/admin-users.component';

export const adminRoutes: Routes = [
  {
    path: '',
    component: AdminPanelComponent,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'magazalar' },
      { path: 'magazalar', component: AdminSellersComponent },
      { path: 'siparisler', component: AdminOrdersComponent },
      { path: 'kategoriler', component: AdminCategoriesComponent },
      { path: 'kullanicilar', component: AdminUsersComponent },
      { path: 'islemler', component: AdminAuditLogsComponent },
      { path: 'girisler', component: AdminLoginHistoriesComponent },
    ],
  },
];
