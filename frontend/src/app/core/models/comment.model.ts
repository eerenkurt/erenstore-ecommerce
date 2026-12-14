export interface ProductComment {
  id: number;
  productId: number;
  productName: string;
  userId: number;
  userName: string;
  rating: number;
  text: string;
  createdDate: string;
  updatedDate: string | null;
}

export interface SaveCommentRequest {
  rating: number;
  text: string;
}
