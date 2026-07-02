import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../config/api.config';
import { Category } from '../models/category.model';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  constructor(private http: HttpClient) {}

  getAll(): Observable<Category[]> {
    return this.http.get<Category[]>(`${API_BASE_URL}/categories`);
  }

  create(name: string): Observable<Category> {
    return this.http.post<Category>(`${API_BASE_URL}/categories`, { name });
  }

  update(id: number, name: string): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${API_BASE_URL}/categories`, { id, name });
  }

  delete(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${API_BASE_URL}/categories/${id}`);
  }
}
