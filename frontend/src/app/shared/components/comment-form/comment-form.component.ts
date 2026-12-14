import { Component, OnInit, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SaveCommentRequest } from '../../../core/models/comment.model';
import { RatingStarsComponent } from '../rating-stars/rating-stars.component';

// yeni yorum yazarken ve yorum düzenlerken aynı form kullanılır
@Component({
  selector: 'app-comment-form',
  imports: [FormsModule, RatingStarsComponent],
  template: `
    <form (ngSubmit)="saved.emit({ rating: rating(), text: text.trim() })" class="card p-5 space-y-4">
      <app-rating-stars [value]="rating()" [editable]="true" (valueChange)="rating.set($event)" />
      <textarea class="field resize-none" name="text" rows="3" maxlength="1000" [(ngModel)]="text" required
        placeholder="Ürün hakkında ne düşünüyorsunuz?" aria-label="Yorumunuz"></textarea>
      <div class="flex gap-3">
        <button type="submit" class="btn-primary btn-small" [disabled]="rating() === 0 || !text.trim()">Kaydet</button>
        @if (cancellable()) {
          <button type="button" class="btn-secondary btn-small" (click)="cancelled.emit()">Vazgeç</button>
        }
      </div>
    </form>
  `,
})
export class CommentFormComponent implements OnInit {
  initial = input<SaveCommentRequest>();
  cancellable = input(false);
  saved = output<SaveCommentRequest>();
  cancelled = output<void>();

  rating = signal(0);
  text = '';

  ngOnInit(): void {
    this.rating.set(this.initial()?.rating ?? 0);
    this.text = this.initial()?.text ?? '';
  }
}
