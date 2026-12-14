import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { Category } from '../../../core/models/category.model';
import { CategoryService } from '../../../core/services/category.service';
import { ConfirmService } from '../../../core/services/confirm.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-admin-categories',
  imports: [FormsModule],
  template: `
    <form (ngSubmit)="add()" class="mb-5 flex gap-3 max-w-lg">
      <input class="field" name="newName" [(ngModel)]="newName" placeholder="Yeni kategori adı" aria-label="Yeni kategori adı" />
      <button type="submit" class="btn-primary" [disabled]="!newName.trim()">Ekle</button>
    </form>
    <div class="table-wrap max-w-lg">
      <table>
        <thead><tr><th>Kategori</th><th></th></tr></thead>
        <tbody>
          @for (category of categories(); track category.id) {
            <tr>
              @if (editingId() === category.id) {
                <td><input class="field py-1.5" [(ngModel)]="editName" aria-label="Kategori adı" (keydown.enter)="save(category.id)" (keydown.escape)="editingId.set(null)" /></td>
                <td class="text-right whitespace-nowrap">
                  <button type="button" class="link text-xs mr-4" [disabled]="!editName.trim()" (click)="save(category.id)">Kaydet</button>
                  <button type="button" class="link-danger" (click)="editingId.set(null)">Vazgeç</button>
                </td>
              } @else {
                <td class="font-medium text-slate-900">{{ category.name }}</td>
                <td class="text-right whitespace-nowrap">
                  <button type="button" class="link text-xs mr-4" (click)="startEdit(category)">Düzenle</button>
                  <button type="button" class="link-danger" (click)="delete(category)">Sil</button>
                </td>
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class AdminCategoriesComponent {
  private categoryService = inject(CategoryService);
  private confirm = inject(ConfirmService);
  private toast = inject(ToastService);

  categories = signal<Category[]>([]);
  editingId = signal<number | null>(null);
  newName = '';
  editName = '';

  constructor() {
    this.load();
  }

  add(): void {
    this.run(this.categoryService.create(this.newName.trim()), 'Kategori eklendi.');
    this.newName = '';
  }

  startEdit(category: Category): void {
    this.editName = category.name;
    this.editingId.set(category.id);
  }

  save(id: number): void {
    if (!this.editName.trim()) return;
    this.run(this.categoryService.update(id, this.editName.trim()), 'Kategori güncellendi.');
    this.editingId.set(null);
  }

  async delete(category: Category): Promise<void> {
    if (await this.confirm.ask('Kategori silinsin mi?', `"${category.name}" silinecek. İçinde ürün olan kategori silinemez.`)) {
      this.run(this.categoryService.delete(category.id), 'Kategori silindi.');
    }
  }

  private run(call: Observable<unknown>, message: string): void {
    call.subscribe({
      next: () => {
        this.toast.show(message);
        this.load();
      },
      error: error => this.toast.error(error),
    });
  }

  private load(): void {
    this.categoryService.getAll().subscribe({
      next: categories => this.categories.set(categories),
      error: error => this.toast.error(error),
    });
  }
}
