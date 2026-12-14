import { Component, computed, input, linkedSignal } from '@angular/core';

// görsel yoksa ya da yüklenemezse ürün adının ilk harfini gösterir
@Component({
  selector: 'app-product-image',
  host: { class: 'block aspect-square overflow-hidden bg-slate-100' },
  template: `
    @if (url() && !failed()) {
      <img [src]="url()" [alt]="name()" loading="lazy" (error)="failed.set(true)" class="w-full h-full object-cover" />
    } @else {
      <span class="w-full h-full flex items-center justify-center text-3xl font-light text-slate-300 uppercase select-none" aria-hidden="true">{{ initial() }}</span>
    }
  `,
})
export class ProductImageComponent {
  url = input<string | null | undefined>(null);
  name = input.required<string>();

  initial = computed(() => this.name().charAt(0));
  // adres değişirse hata durumu sıfırlanır
  failed = linkedSignal({ source: this.url, computation: () => false });
}
