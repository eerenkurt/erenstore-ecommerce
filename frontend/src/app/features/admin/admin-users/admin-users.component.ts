import { Component, inject } from '@angular/core';
import { USER_TYPE_LABELS, UserListItem } from '../../../core/models/user.model';
import { AdminService } from '../../../core/services/admin.service';
import { AuthService } from '../../../core/services/auth.service';
import { ConfirmService } from '../../../core/services/confirm.service';
import { ToastService } from '../../../core/services/toast.service';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { TrDatePipe } from '../../../shared/pipes/tr-date.pipe';
import { PagedList } from '../paged-list';

@Component({
  selector: 'app-admin-users',
  imports: [PaginationComponent, TrDatePipe],
  template: `
    <input class="field mb-5" type="search" placeholder="Ad ya da e-posta ara" aria-label="Kullanıcı ara" #search (input)="list.search(search.value)" />
    @if (list.result(); as result) {
      <div class="table-wrap">
        <table>
          <thead><tr><th>Ad</th><th>E-posta</th><th>Rol</th><th>Kayıt</th><th>Durum</th><th></th></tr></thead>
          <tbody>
            @for (user of result.items; track user.id) {
              <tr>
                <td class="font-medium text-slate-900">{{ user.firstName }} {{ user.lastName }}</td>
                <td>{{ user.email }}</td>
                <td>{{ typeLabels[user.userType] }}</td>
                <td class="text-xs whitespace-nowrap">{{ user.createdDate | trDate }}</td>
                <td>
                  <span class="badge" [class]="user.isActive ? 'bg-brand-50 text-brand-800' : 'bg-red-50 text-red-600'">
                    {{ !user.isActive ? 'Askıda' : user.isEmailConfirmed ? 'Aktif' : 'Doğrulanmadı' }}
                  </span>
                </td>
                <td class="text-right">
                  @if (user.id !== auth.currentUser()?.id) {
                    <button type="button" class="btn-secondary btn-small whitespace-nowrap" (click)="toggle(user)">{{ user.isActive ? 'Askıya Al' : 'Aç' }}</button>
                  }
                </td>
              </tr>
            } @empty {
              <tr><td colspan="6">Eşleşen kullanıcı yok.</td></tr>
            }
          </tbody>
        </table>
      </div>
      <app-pagination [page]="result.pageNumber" [totalPages]="result.totalPages" (pageChange)="list.goToPage($event)" />
    } @else {
      <div class="skeleton h-48"></div>
    }
  `,
})
export class AdminUsersComponent {
  auth = inject(AuthService);
  private adminService = inject(AdminService);
  private confirm = inject(ConfirmService);
  private toast = inject(ToastService);

  readonly typeLabels = USER_TYPE_LABELS;
  list = new PagedList<UserListItem>(request => this.adminService.getUsers(request));

  async toggle(user: UserListItem): Promise<void> {
    if (user.isActive && !(await this.confirm.ask('Hesap askıya alınsın mı?', `${user.email} bir daha giriş yapamayacak.`, 'Askıya Al'))) return;
    this.adminService.setUserActive(user.id, !user.isActive).subscribe({
      next: response => {
        this.toast.show(response.message);
        this.list.load();
      },
      error: error => this.toast.error(error),
    });
  }
}
