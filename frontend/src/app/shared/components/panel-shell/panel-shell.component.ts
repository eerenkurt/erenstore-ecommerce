import { Component, input } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TabLink, TabNavComponent } from '../tab-nav/tab-nav.component';

// başlık + sekmeler + seçili sekmenin içeriği
@Component({
  selector: 'app-panel-shell',
  imports: [RouterOutlet, TabNavComponent],
  template: `
    <div class="page max-w-5xl">
      <h1 class="page-title">{{ heading() }}</h1>
      <app-tab-nav [tabs]="tabs()" />
      <router-outlet />
    </div>
  `,
})
export class PanelShellComponent {
  heading = input.required<string>();
  tabs = input.required<TabLink[]>();
}
