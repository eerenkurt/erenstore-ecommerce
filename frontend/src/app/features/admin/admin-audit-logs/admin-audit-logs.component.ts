import { Component, inject } from '@angular/core';
import { AuditLog } from '../../../core/models/log.model';
import { AdminService } from '../../../core/services/admin.service';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { TrDatePipe } from '../../../shared/pipes/tr-date.pipe';
import { PagedList } from '../paged-list';

@Component({
  selector: 'app-admin-audit-logs',
  imports: [PaginationComponent, TrDatePipe],
  template: `
    <input class="field mb-5" type="search" placeholder="Kullanıcı ya da işlem ara" aria-label="İşlem ara" #search (input)="list.search(search.value)" />
    @if (list.result(); as result) {
      <div class="table-wrap">
        <table>
          <thead><tr><th>Tarih</th><th>Kullanıcı</th><th>İşlem</th><th>Ayrıntı</th></tr></thead>
          <tbody>
            @for (log of result.items; track log.id) {
              <tr>
                <td class="text-xs whitespace-nowrap">{{ log.createdDate | trDate: true }}</td>
                <td>{{ log.userEmail ?? '-' }}</td>
                <td class="text-slate-900">{{ log.action }} <span class="text-xs text-slate-400">#{{ log.entityId }}</span></td>
                <td class="text-xs">{{ log.details }}</td>
              </tr>
            } @empty {
              <tr><td colspan="4">Kayıt yok.</td></tr>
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
export class AdminAuditLogsComponent {
  private adminService = inject(AdminService);
  list = new PagedList<AuditLog>(request => this.adminService.getAuditLogs(request));
}
