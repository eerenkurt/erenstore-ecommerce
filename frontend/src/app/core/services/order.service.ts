import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { PagedResult, PageRequest } from '../models/common.model';
import { CheckoutRequest, Order, OrderStatus } from '../models/order.model';
import { toParams } from '../utils/to-params';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private http = inject(HttpClient);
  private url = `${API_BASE_URL}/orders`;

  placeOrder(request: CheckoutRequest): Observable<{ orderId: number; message: string }> {
    return this.http.post<{ orderId: number; message: string }>(this.url, request);
  }

  getMine(): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.url}/my-orders`);
  }

  // yalnızca giriş yapan satıcının kalemlerini içerir
  getForSeller(): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.url}/seller-orders`);
  }

  getAll(request: PageRequest): Observable<PagedResult<Order>> {
    return this.http.get<PagedResult<Order>>(`${this.url}/all-orders`, { params: toParams(request) });
  }

  updateItemStatus(itemId: number, status: OrderStatus): Observable<unknown> {
    return this.http.put(`${this.url}/items/${itemId}/status`, { status });
  }

  updateStatus(orderId: number, status: OrderStatus): Observable<unknown> {
    return this.http.put(`${this.url}/${orderId}/status`, { status });
  }
}
