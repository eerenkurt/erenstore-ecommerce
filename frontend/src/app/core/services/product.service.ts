import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { MessageResponse, PagedResult } from '../models/common.model';
import { Product, ProductFilter, SaveProductRequest } from '../models/product.model';
import { toParams } from '../utils/to-params';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private http = inject(HttpClient);
  private url = `${API_BASE_URL}/products`;

  getAll(filter: ProductFilter = {}): Observable<PagedResult<Product>> {
    return this.http.get<PagedResult<Product>>(this.url, { params: toParams(filter) });
  }

  getById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.url}/${id}`);
  }

  getTags(): Observable<string[]> {
    return this.http.get<string[]>(`${this.url}/tags`);
  }

  getMine(): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.url}/my-products`);
  }

  create(request: SaveProductRequest): Observable<Product> {
    return this.http.post<Product>(this.url, request);
  }

  update(id: number, request: SaveProductRequest): Observable<unknown> {
    return this.http.put(this.url, { id, ...request });
  }

  delete(id: number): Observable<MessageResponse> {
    return this.http.delete<MessageResponse>(`${this.url}/${id}`);
  }
}
