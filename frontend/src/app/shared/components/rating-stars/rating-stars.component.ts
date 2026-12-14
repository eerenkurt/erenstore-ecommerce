import { Component, input, output } from '@angular/core';

const STAR = 'M12 2.5l2.94 5.96 6.58.96-4.76 4.64 1.12 6.55L12 17.52l-5.88 3.09 1.12-6.55L2.48 9.42l6.58-.96z';

@Component({
  selector: 'app-rating-stars',
  host: { class: 'inline-flex items-center gap-0.5' },
  template: `
    @for (star of [1, 2, 3, 4, 5]; track star) {
      @if (editable()) {
        <button type="button" class="cursor-pointer" (click)="valueChange.emit(star)" [attr.aria-label]="star + ' yıldız'">
          <svg class="w-6 h-6" [class]="star <= value() ? 'text-brand-600' : 'text-slate-200'" viewBox="0 0 24 24" fill="currentColor"><path [attr.d]="path" /></svg>
        </button>
      } @else {
        <svg class="w-3.5 h-3.5" [class]="star <= roundedValue() ? 'text-brand-600' : 'text-slate-200'" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path [attr.d]="path" /></svg>
      }
    }
  `,
})
export class RatingStarsComponent {
  value = input.required<number>();
  editable = input(false);
  valueChange = output<number>();

  readonly path = STAR;

  roundedValue(): number {
    return Math.round(this.value());
  }
}
