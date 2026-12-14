import { Injectable, signal } from '@angular/core';

export interface ConfirmRequest {
  title: string;
  text: string;
  actionLabel: string;
  resolve: (confirmed: boolean) => void;
}

// geri alınamayan işlemlerden önce onay sorar: if (await confirm.ask(...)) ...
@Injectable({ providedIn: 'root' })
export class ConfirmService {
  readonly request = signal<ConfirmRequest | null>(null);

  ask(title: string, text: string, actionLabel = 'Sil'): Promise<boolean> {
    this.answer(false);
    return new Promise(resolve => this.request.set({ title, text, actionLabel, resolve }));
  }

  answer(confirmed: boolean): void {
    this.request()?.resolve(confirmed);
    this.request.set(null);
  }
}
