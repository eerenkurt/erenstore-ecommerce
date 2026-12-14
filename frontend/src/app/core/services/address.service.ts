import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { Address, CreateAddressRequest } from '../models/address.model';
import { MessageResponse } from '../models/common.model';

@Injectable({ providedIn: 'root' })
export class AddressService {
  private http = inject(HttpClient);
  private url = `${API_BASE_URL}/addresses`;

  getAll(): Observable<Address[]> {
    return this.http.get<Address[]>(this.url);
  }

  create(request: CreateAddressRequest): Observable<Address> {
    return this.http.post<Address>(this.url, request);
  }

  delete(id: number): Observable<MessageResponse> {
    return this.http.delete<MessageResponse>(`${this.url}/${id}`);
  }
}
