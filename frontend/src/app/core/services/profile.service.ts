import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { MessageResponse } from '../models/common.model';
import { UpdateProfileRequest, UserProfile } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private http = inject(HttpClient);
  private url = `${API_BASE_URL}/profile`;

  get(): Observable<UserProfile> {
    return this.http.get<UserProfile>(this.url);
  }

  update(request: UpdateProfileRequest): Observable<UserProfile> {
    return this.http.put<UserProfile>(this.url, request);
  }

  changePassword(currentPassword: string, newPassword: string): Observable<MessageResponse> {
    return this.http.put<MessageResponse>(`${this.url}/password`, { currentPassword, newPassword });
  }
}
