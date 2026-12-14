import { Component, input, linkedSignal } from '@angular/core';
import { ProductImageComponent } from '../../../shared/components/product-image/product-image.component';

@Component({
  selector: 'app-product-gallery',
  imports: [ProductImageComponent],
  template: `
    <app-product-image class="rounded-2xl" [url]="selected()" [name]="name()" />
    @if (urls().length > 1) {
      <div class="mt-3 flex gap-3">
        @for (url of urls(); track $index) {
          <button type="button" (click)="selected.set(url)" [attr.aria-label]="$index + 1 + '. görsel'"
            class="w-16 rounded-lg overflow-hidden border-2 cursor-pointer" [class]="url === selected() ? 'border-brand-600' : 'border-transparent'">
            <app-product-image [url]="url" [name]="name()" />
          </button>
        }
      </div>
    }
  `,
})
export class ProductGalleryComponent {
  urls = input.required<string[]>();
  name = input.required<string>();
  selected = linkedSignal(() => this.urls()[0] ?? null);
}
