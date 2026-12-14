import { Routes } from '@angular/router';
import { AccountComponent } from './account.component';
import { AddressesComponent } from './addresses/addresses.component';
import { ChangePasswordComponent } from './change-password/change-password.component';
import { MyCommentsComponent } from './my-comments/my-comments.component';
import { ProfileInfoComponent } from './profile-info/profile-info.component';

export const accountRoutes: Routes = [
  {
    path: '',
    component: AccountComponent,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'bilgiler' },
      { path: 'bilgiler', component: ProfileInfoComponent },
      { path: 'adresler', component: AddressesComponent },
      { path: 'yorumlar', component: MyCommentsComponent },
      { path: 'sifre', component: ChangePasswordComponent },
    ],
  },
];
