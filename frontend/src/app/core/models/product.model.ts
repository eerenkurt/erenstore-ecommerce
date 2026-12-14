export interface Product {
  id: number;
  name: string;
  price: number;
  stock: number;
  sellerId: number;
  categoryId: number;
  categoryName: string;
  description?: string;
}

export interface CreateProductRequest {
  name: string;
  price: number;
  stock: number;
  categoryId: number;
  description?: string;
}

export interface UpdateProductRequest {
  id: number;
  name: string;
  price: number;
  stock: number;
  categoryId: number;
  description?: string;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

export interface ProductFilter {
  searchTerm?: string;
  categoryId?: number;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: 'priceAsc' | 'priceDesc';
  pageNumber?: number;
  pageSize?: number;
}
