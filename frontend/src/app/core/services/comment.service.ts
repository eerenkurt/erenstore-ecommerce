import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { ProductComment, SaveCommentRequest } from '../models/comment.model';
import { MessageResponse } from '../models/common.model';

@Injectable({ providedIn: 'root' })
export class CommentService {
  private http = inject(HttpClient);
  private url = `${API_BASE_URL}/comments`;

  getByProduct(productId: number): Observable<ProductComment[]> {
    return this.http.get<ProductComment[]>(`${this.url}/product/${productId}`);
  }

  getMine(): Observable<ProductComment[]> {
    return this.http.get<ProductComment[]>(`${this.url}/my-comments`);
  }

  // yalnızca ürünü teslim almış ve henüz yorum yapmamış kullanıcı yorum yazabilir
  getEligibility(productId: number): Observable<{ canComment: boolean }> {
    return this.http.get<{ canComment: boolean }>(`${this.url}/product/${productId}/eligibility`);
  }

  create(productId: number, request: SaveCommentRequest): Observable<ProductComment> {
    return this.http.post<ProductComment>(`${this.url}/product/${productId}`, request);
  }

  update(id: number, request: SaveCommentRequest): Observable<ProductComment> {
    return this.http.put<ProductComment>(`${this.url}/${id}`, request);
  }

  delete(id: number): Observable<MessageResponse> {
    return this.http.delete<MessageResponse>(`${this.url}/${id}`);
  }
}
