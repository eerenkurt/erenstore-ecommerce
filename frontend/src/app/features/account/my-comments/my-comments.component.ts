import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductComment, SaveCommentRequest } from '../../../core/models/comment.model';
import { CommentService } from '../../../core/services/comment.service';
import { ConfirmService } from '../../../core/services/confirm.service';
import { ToastService } from '../../../core/services/toast.service';
import { CommentFormComponent } from '../../../shared/components/comment-form/comment-form.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { RatingStarsComponent } from '../../../shared/components/rating-stars/rating-stars.component';
import { TrDatePipe } from '../../../shared/pipes/tr-date.pipe';

@Component({
  selector: 'app-my-comments',
  imports: [RouterLink, CommentFormComponent, EmptyStateComponent, RatingStarsComponent, TrDatePipe],
  template: `
    <div class="space-y-3">
      @for (comment of comments(); track comment.id) {
        @if (editingId() === comment.id) {
          <app-comment-form [initial]="comment" [cancellable]="true" (saved)="update(comment.id, $event)" (cancelled)="editingId.set(null)" />
        } @else {
          <article class="card p-5">
            <div class="flex items-center gap-3">
              <a [routerLink]="['/urun', comment.productId]" class="text-sm font-medium text-slate-900 hover:text-brand-700">{{ comment.productName }}</a>
              <app-rating-stars [value]="comment.rating" />
              <span class="ml-auto text-xs text-slate-400">{{ comment.createdDate | trDate }}</span>
            </div>
            <p class="mt-2 text-sm text-slate-600 leading-relaxed whitespace-pre-line">{{ comment.text }}</p>
            <div class="mt-3 flex gap-4">
              <button type="button" class="link text-xs" (click)="editingId.set(comment.id)">Düzenle</button>
              <button type="button" class="link-danger" (click)="delete(comment)">Sil</button>
            </div>
          </article>
        }
      } @empty {
        @if (comments()) {
          <app-empty-state icon="order" title="Henüz yorumunuz yok" subtitle="Teslim aldığınız ürünlerin sayfasından yorum yazabilirsiniz."
            ctaLabel="Siparişlerim" ctaLink="/siparislerim" />
        } @else {
          <div class="skeleton h-28"></div>
        }
      }
    </div>
  `,
})
export class MyCommentsComponent {
  private commentService = inject(CommentService);
  private confirm = inject(ConfirmService);
  private toast = inject(ToastService);

  comments = signal<ProductComment[] | null>(null);
  editingId = signal<number | null>(null);

  constructor() {
    this.load();
  }

  update(id: number, request: SaveCommentRequest): void {
    this.commentService.update(id, request).subscribe({
      next: () => {
        this.editingId.set(null);
        this.toast.show('Yorumunuz güncellendi.');
        this.load();
      },
      error: error => this.toast.error(error),
    });
  }

  async delete(comment: ProductComment): Promise<void> {
    if (!(await this.confirm.ask('Yorum silinsin mi?', 'Bu işlem geri alınamaz.'))) return;
    this.commentService.delete(comment.id).subscribe({ next: () => this.load(), error: error => this.toast.error(error) });
  }

  private load(): void {
    this.commentService.getMine().subscribe({
      next: comments => this.comments.set(comments),
      error: error => this.toast.error(error),
    });
  }
}
