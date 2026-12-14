import { Component } from '@angular/core';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-not-found',
  imports: [EmptyStateComponent],
  template: `
    <div class="page">
      <app-empty-state icon="search" title="Sayfa bulunamadı" subtitle="Aradığınız sayfa taşınmış ya da hiç var olmamış olabilir."
        ctaLabel="Ana Sayfaya Dön" ctaLink="/" />
    </div>
  `,
})
export class NotFoundComponent {}
