import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-quantity-stepper',
  template: `
    <div class="inline-flex items-center border border-slate-200 rounded-lg text-sm text-slate-600">
      <button type="button" class="w-9 h-9 hover:text-slate-900 disabled:opacity-30 cursor-pointer" aria-label="Azalt"
        [disabled]="value() <= 1" (click)="valueChange.emit(value() - 1)">−</button>
      <span class="w-8 text-center font-medium text-slate-900">{{ value() }}</span>
      <button type="button" class="w-9 h-9 hover:text-slate-900 disabled:opacity-30 cursor-pointer" aria-label="Artır"
        [disabled]="value() >= max()" (click)="valueChange.emit(value() + 1)">+</button>
    </div>
  `,
})
export class QuantityStepperComponent {
  value = input.required<number>();
  max = input.required<number>();
  valueChange = output<number>();
}
