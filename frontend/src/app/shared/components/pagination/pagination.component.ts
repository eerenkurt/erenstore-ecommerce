import { Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'app-pagination',
  template: `
    @if (totalPages() > 1) {
      <nav class="mt-10 flex items-center justify-center gap-2" aria-label="Sayfalar">
        <button type="button" class="btn-secondary btn-small" [disabled]="page() <= 1" (click)="pageChange.emit(page() - 1)">Önceki</button>
        @for (number of visiblePages(); track number) {
          <button type="button" class="chip rounded-lg px-3" [class.chip-active]="number === page()"
            [attr.aria-current]="number === page() ? 'page' : null" (click)="pageChange.emit(number)">{{ number }}</button>
        }
        <button type="button" class="btn-secondary btn-small" [disabled]="page() >= totalPages()" (click)="pageChange.emit(page() + 1)">Sonraki</button>
      </nav>
    }
  `,
})
export class PaginationComponent {
  page = input.required<number>();
  totalPages = input.required<number>();
  pageChange = output<number>();

  // çok sayfa olduğunda yalnızca bulunulan sayfanın çevresi gösterilir
  visiblePages = computed(() => {
    const first = Math.max(1, Math.min(this.page() - 2, this.totalPages() - 4));
    const last = Math.min(this.totalPages(), first + 4);
    return Array.from({ length: last - first + 1 }, (_, i) => first + i);
  });
}
