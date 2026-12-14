import { Component, ElementRef, effect, inject, viewChild } from '@angular/core';
import { ConfirmService } from '../../../core/services/confirm.service';

@Component({
  selector: 'app-confirm-dialog',
  template: `
    <!-- tarayıcının kendi dialog'u: odak ve Esc tuşu hazır gelir -->
    <dialog #dialog (cancel)="confirm.answer(false)" aria-labelledby="confirm-title"
      class="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-slate-200 bg-white p-6 backdrop:bg-black/40">
      @if (confirm.request(); as request) {
        <h2 id="confirm-title" class="text-base font-semibold text-slate-900">{{ request.title }}</h2>
        <p class="mt-2 text-sm text-slate-500 leading-relaxed">{{ request.text }}</p>
        <div class="mt-6 flex justify-end gap-3">
          <button type="button" class="btn-secondary" (click)="confirm.answer(false)">Vazgeç</button>
          <button type="button" class="btn-primary" (click)="confirm.answer(true)">{{ request.actionLabel }}</button>
        </div>
      }
    </dialog>
  `,
})
export class ConfirmDialogComponent {
  confirm = inject(ConfirmService);
  private dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    effect(() => {
      const element = this.dialog().nativeElement;
      if (this.confirm.request()) element.showModal();
      else element.close();
    });
  }
}
