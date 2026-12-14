import { Injectable, signal } from '@angular/core';

const THEME_KEY = 'eren_store_theme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  // ilk değer index.html'de uygulanan sınıftan okunur
  readonly isDark = signal(document.documentElement.classList.contains('dark'));

  toggle(): void {
    this.isDark.update(dark => !dark);
    document.documentElement.classList.toggle('dark', this.isDark());
    localStorage.setItem(THEME_KEY, this.isDark() ? 'dark' : 'light');
  }
}
