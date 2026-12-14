import { Component, computed, inject } from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { PanelShellComponent } from '../../shared/components/panel-shell/panel-shell.component';

@Component({
  selector: 'app-account',
  imports: [PanelShellComponent],
  template: `<app-panel-shell heading="Hesabım" [tabs]="tabs()" />`,
})
export class AccountComponent {
  private auth = inject(AuthService);

  tabs = computed(() => [
    { label: 'Bilgilerim', path: '/hesabim/bilgiler' },
    // yönetici alışveriş yapmadığı için adresi ve yorumu yoktur
    ...(this.auth.canShop()
      ? [
          { label: 'Adreslerim', path: '/hesabim/adresler' },
          { label: 'Yorumlarım', path: '/hesabim/yorumlar' },
        ]
      : []),
    { label: 'Şifre', path: '/hesabim/sifre' },
  ]);
}
