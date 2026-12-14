export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  ratingAverage: number;
  ratingCount: number;
  sellerId: number;
  storeName: string;
  categoryId: number;
  categoryName: string;
  imageUrls: string[];
  tags: string[];
}

export interface SaveProductRequest {
  name: string;
  description: string;
  price: number;
  stock: number;
  categoryId: number;
  imageUrls: string[];
  tags: string[];
}

export type ProductSort = 'priceAsc' | 'priceDesc' | 'nameAsc' | 'rating';

export interface ProductFilter {
  searchTerm?: string;
  categoryId?: number;
  sellerId?: number;
  tag?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  sortBy?: ProductSort;
  pageNumber?: number;
  pageSize?: number;
}
