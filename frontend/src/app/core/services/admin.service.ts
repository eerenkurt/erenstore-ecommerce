import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { MessageResponse, PagedResult, PageRequest } from '../models/common.model';
import { AuditLog, LoginHistory } from '../models/log.model';
import { Seller, SellerStatus } from '../models/seller.model';
import { UserListItem } from '../models/user.model';
import { toParams } from '../utils/to-params';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private http = inject(HttpClient);
  private url = `${API_BASE_URL}/admin`;

  getUsers(request: PageRequest): Observable<PagedResult<UserListItem>> {
    return this.http.get<PagedResult<UserListItem>>(`${this.url}/users`, { params: toParams(request) });
  }

  setUserActive(id: number, isActive: boolean): Observable<MessageResponse> {
    return this.http.put<MessageResponse>(`${this.url}/users/${id}/status`, { isActive });
  }

  getSellers(): Observable<Seller[]> {
    return this.http.get<Seller[]>(`${this.url}/sellers`);
  }

  setSellerStatus(id: number, status: SellerStatus): Observable<MessageResponse> {
    return this.http.put<MessageResponse>(`${this.url}/sellers/${id}/status`, { status });
  }

  getAuditLogs(request: PageRequest): Observable<PagedResult<AuditLog>> {
    return this.http.get<PagedResult<AuditLog>>(`${this.url}/audit-logs`, { params: toParams(request) });
  }

  getLoginHistories(request: PageRequest): Observable<PagedResult<LoginHistory>> {
    return this.http.get<PagedResult<LoginHistory>>(`${this.url}/login-histories`, { params: toParams(request) });
  }
}
