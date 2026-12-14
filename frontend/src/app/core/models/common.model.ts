export interface MessageResponse {
  message: string;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

export interface PageRequest {
  searchTerm?: string;
  pageNumber?: number;
  pageSize?: number;
}
