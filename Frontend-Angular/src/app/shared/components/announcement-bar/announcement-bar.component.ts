import { Component, signal, OnInit, OnDestroy } from '@angular/core';

@Component({
  selector: 'app-announcement-bar',
  standalone: true,
  template: `
    <div class="bg-brand-950 h-8 flex items-center justify-center overflow-hidden px-4">
      <p class="text-xs text-brand-100 tracking-wide transition-opacity duration-500 ease-in-out"
        [class.opacity-0]="!visible()">
        <span class="text-brand-300 mr-1.5">✦</span>{{ messages[index()] }}
      </p>
    </div>
  `,
})
export class AnnouncementBarComponent implements OnInit, OnDestroy {
  readonly messages = [
    '1.500 TL üzeri siparişlerde kargo bedava',
    'Vade farksız 3 taksit imkanı',
    'Yeni üyelere özel avantajlar',
  ];

  index = signal(0);
  visible = signal(true);
  private timer?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    this.timer = setInterval(() => {
      this.visible.set(false);
      // Soluklaşma bitince mesajı değiştirip geri getir
      setTimeout(() => {
        this.index.update(i => (i + 1) % this.messages.length);
        this.visible.set(true);
      }, 500);
    }, 3500);
  }

  ngOnDestroy(): void {
    clearInterval(this.timer);
  }
}
