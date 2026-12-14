export interface CartItem {
  id: number;
  productId: number;
  productName: string;
  imageUrl: string | null;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  stock: number;
  // satıştan kalkan ya da stoğu yetmeyen ürün; ödemeden önce sepetten çıkarılmalı
  isAvailable: boolean;
}

export interface Cart {
  items: CartItem[];
  totalAmount: number;
}
