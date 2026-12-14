import { Injectable, signal } from '@angular/core';
import { errorMessage } from '../utils/error-message';

export interface Toast {
  id: number;
  text: string;
  isError: boolean;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 0;
  readonly toasts = signal<Toast[]>([]);

  show(text: string, isError = false): void {
    const id = this.nextId++;
    this.toasts.update(list => [...list, { id, text, isError }]);
    setTimeout(() => this.dismiss(id), 3500);
  }

  // HTTP hatasını kullanıcıya gösterilecek metne çevirip gösterir
  error(error: unknown): void {
    this.show(errorMessage(error), true);
  }

  dismiss(id: number): void {
    this.toasts.update(list => list.filter(t => t.id !== id));
  }
}
