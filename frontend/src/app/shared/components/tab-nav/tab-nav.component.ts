import { Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

export interface TabLink {
  label: string;
  path: string;
}

// hesap, satıcı ve yönetici panellerinin sekmeleri; her sekme ayrı bir adrestir
@Component({
  selector: 'app-tab-nav',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="mt-6 mb-8 flex gap-6 border-b border-slate-200 overflow-x-auto">
      @for (tab of tabs(); track tab.path) {
        <a [routerLink]="tab.path" routerLinkActive="!border-brand-700 !text-brand-800"
          class="-mb-px pb-3 text-sm font-medium whitespace-nowrap border-b-2 border-transparent text-slate-500 hover:text-slate-900 transition-colors">{{ tab.label }}</a>
      }
    </nav>
  `,
})
export class TabNavComponent {
  tabs = input.required<TabLink[]>();
}
