import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-empty-state',
  imports: [RouterLink],
  template: `
    <div class="text-center py-16 px-6 border border-slate-200 rounded-xl">
      <div class="mx-auto mb-4 w-11 h-11 rounded-full bg-slate-50 flex items-center justify-center">
        <svg class="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
          @switch (icon) {
            @case ('cart') {
              <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
            }
            @case ('order') {
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            }
            @case ('address') {
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
            }
            @case ('box') {
              <path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            }
            @case ('heart') {
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 20.5s-7.5-4.6-9.2-9.2C1.6 7.9 3.7 4.8 7 4.8c2.1 0 3.9 1.1 5 2.9 1.1-1.8 2.9-2.9 5-2.9 3.3 0 5.4 3.1 4.2 6.5-1.7 4.6-9.2 9.2-9.2 9.2z" />
            }
            @default {
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-4.35-4.35M17 10a7 7 0 11-14 0 7 7 0 0114 0z" />
            }
          }
        </svg>
      </div>
      <p class="text-sm font-medium text-slate-900">{{ title }}</p>
      @if (subtitle) {
        <p class="mt-1 text-xs text-slate-400">{{ subtitle }}</p>
      }
      @if (ctaLabel && ctaLink) {
        <a [routerLink]="ctaLink"
          class="btn-secondary btn-small mt-5">
          {{ ctaLabel }}
        </a>
      }
    </div>
  `,
})
export class EmptyStateComponent {
  @Input({ required: true }) title = '';
  @Input() subtitle = '';
  @Input() icon: 'cart' | 'order' | 'address' | 'box' | 'heart' | 'search' = 'search';
  @Input() ctaLabel = '';
  @Input() ctaLink = '';
}
