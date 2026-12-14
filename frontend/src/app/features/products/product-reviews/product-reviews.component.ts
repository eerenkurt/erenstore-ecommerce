import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { ProductComment, SaveCommentRequest } from '../../../core/models/comment.model';
import { AuthService } from '../../../core/services/auth.service';
import { CommentService } from '../../../core/services/comment.service';
import { ConfirmService } from '../../../core/services/confirm.service';
import { ToastService } from '../../../core/services/toast.service';
import { CommentFormComponent } from '../../../shared/components/comment-form/comment-form.component';
import { RatingStarsComponent } from '../../../shared/components/rating-stars/rating-stars.component';
import { TrDatePipe } from '../../../shared/pipes/tr-date.pipe';

@Component({
  selector: 'app-product-reviews',
  imports: [CommentFormComponent, RatingStarsComponent, TrDatePipe],
  template: `
    <h2 class="text-lg font-semibold text-slate-900 mb-5">Yorumlar ({{ comments().length }})</h2>

    @if (canComment()) {
      <app-comment-form class="block mb-6" (saved)="create($event)" />
    }

    @for (comment of comments(); track comment.id) {
      <article class="py-5 border-t border-slate-200">
        <div class="flex items-center gap-3 text-xs text-slate-400">
          <span class="text-sm font-medium text-slate-900">{{ comment.userName }}</span>
          <app-rating-stars [value]="comment.rating" />
          <span>{{ comment.createdDate | trDate }}</span>
          @if (comment.userId === auth.currentUser()?.id || auth.currentRole() === 'Admin') {
            <button type="button" class="link-danger ml-auto" (click)="delete(comment)">Sil</button>
          }
        </div>
        <p class="mt-2 text-sm text-slate-600 leading-relaxed whitespace-pre-line">{{ comment.text }}</p>
      </article>
    } @empty {
      <p class="text-sm text-slate-500">Bu ürüne henüz yorum yapılmamış. Ürünü teslim alan müşteriler yorum yazabilir.</p>
    }
  `,
})
export class ProductReviewsComponent {
  productId = input.required<number>();
  // ürünün ortalama puanı değişmiş olabilir
  changed = output<void>();

  auth = inject(AuthService);
  private commentService = inject(CommentService);
  private confirm = inject(ConfirmService);
  private toast = inject(ToastService);

  comments = signal<ProductComment[]>([]);
  private isEligible = signal(false);
  canComment = computed(() => this.auth.canShop() && this.isEligible());

  constructor() {
    effect(() => this.load(this.productId()));
  }

  create(request: SaveCommentRequest): void {
    this.commentService.create(this.productId(), request).subscribe({
      next: () => this.reload('Yorumunuz eklendi.'),
      error: error => this.toast.error(error),
    });
  }

  async delete(comment: ProductComment): Promise<void> {
    if (!(await this.confirm.ask('Yorum silinsin mi?', 'Bu işlem geri alınamaz.'))) return;
    this.commentService.delete(comment.id).subscribe({
      next: response => this.reload(response.message),
      error: error => this.toast.error(error),
    });
  }

  private reload(message: string): void {
    this.toast.show(message);
    this.load(this.productId());
    this.changed.emit();
  }

  private load(productId: number): void {
    this.commentService.getByProduct(productId).subscribe({
      next: comments => this.comments.set(comments),
      error: error => this.toast.error(error),
    });

    this.isEligible.set(false);
    if (!this.auth.canShop()) return;
    this.commentService.getEligibility(productId).subscribe({
      next: response => this.isEligible.set(response.canComment),
      error: () => undefined,
    });
  }
}
