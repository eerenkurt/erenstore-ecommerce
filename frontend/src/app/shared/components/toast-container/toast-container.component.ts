import { Component, inject } from '@angular/core';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast-container',
  template: `
    <div class="fixed bottom-6 inset-x-4 sm:left-auto sm:right-6 sm:w-80 z-50 space-y-2" aria-live="polite">
      @for (toast of toastService.toasts(); track toast.id) {
        <button type="button" (click)="toastService.dismiss(toast.id)"
          class="block w-full text-left text-sm px-4 py-3 rounded-xl border cursor-pointer"
          [class]="toast.isError ? 'bg-red-50 border-red-200 text-red-600' : 'bg-slate-900 border-slate-900 text-white'">
          {{ toast.text }}
        </button>
      }
    </div>
  `,
})
export class ToastContainerComponent {
  toastService = inject(ToastService);
}
