import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { MessageResponse } from '../models/common.model';
import { Seller, SellerApplication, Store } from '../models/seller.model';

@Injectable({ providedIn: 'root' })
export class SellerService {
  private http = inject(HttpClient);
  private url = `${API_BASE_URL}/sellers`;

  getStore(id: number): Observable<Store> {
    return this.http.get<Store>(`${this.url}/${id}`);
  }

  // hiç başvuru yapılmadıysa null döner
  getMine(): Observable<Seller | null> {
    return this.http.get<Seller | null>(`${this.url}/me`);
  }

  apply(request: SellerApplication): Observable<MessageResponse> {
    return this.http.post<MessageResponse>(`${this.url}/apply`, request);
  }
}
