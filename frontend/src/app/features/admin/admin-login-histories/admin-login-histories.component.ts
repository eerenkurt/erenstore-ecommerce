import { Component, inject } from '@angular/core';
import { LoginHistory } from '../../../core/models/log.model';
import { AdminService } from '../../../core/services/admin.service';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { TrDatePipe } from '../../../shared/pipes/tr-date.pipe';
import { PagedList } from '../paged-list';

@Component({
  selector: 'app-admin-login-histories',
  imports: [PaginationComponent, TrDatePipe],
  template: `
    <input class="field mb-5" type="search" placeholder="E-posta ya da IP ara" aria-label="Giriş kaydı ara" #search (input)="list.search(search.value)" />
    @if (list.result(); as result) {
      <div class="table-wrap">
        <table>
          <thead><tr><th>Tarih</th><th>E-posta</th><th>IP</th><th>Tarayıcı</th><th>Sonuç</th></tr></thead>
          <tbody>
            @for (login of result.items; track login.id) {
              <tr>
                <td class="text-xs whitespace-nowrap">{{ login.createdDate | trDate: true }}</td>
                <td>{{ login.userEmail }}</td>
                <td class="text-xs">{{ login.ipAddress }}</td>
                <td class="text-xs max-w-56 truncate" [title]="login.userAgent ?? ''">{{ login.userAgent }}</td>
                <td>
                  <span class="badge" [class]="login.isSuccessful ? 'bg-brand-50 text-brand-800' : 'bg-red-50 text-red-600'">
                    {{ login.isSuccessful ? 'Başarılı' : (login.failureReason ?? 'Başarısız') }}
                  </span>
                </td>
              </tr>
            } @empty {
              <tr><td colspan="5">Kayıt yok.</td></tr>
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
export class AdminLoginHistoriesComponent {
  private adminService = inject(AdminService);
  list = new PagedList<LoginHistory>(request => this.adminService.getLoginHistories(request));
}
