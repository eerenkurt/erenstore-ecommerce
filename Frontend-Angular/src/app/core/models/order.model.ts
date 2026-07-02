export interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: number;
  customerId: number;
  totalAmount: number;
  status: number;
  createdDate: string;
  recipientName: string;
  phoneNumber: string;
  city: string;
  district: string;
  addressLine: string;
  postalCode?: string;
  paymentStatus: number;
  orderItems: OrderItem[];
}

export interface CheckoutRequest {
  addressId?: number | null;
  recipientName?: string;
  phoneNumber?: string;
  city?: string;
  district?: string;
  addressLine?: string;
  postalCode?: string;
  saveAddress?: boolean;
  addressTitle?: string;
  cardHolderName: string;
  cardNumber: string;
  expiryDate: string;
  cvv: string;
}

export const ORDER_STATUS_LABELS: Record<number, string> = {
  1: 'Yeni',
  2: 'İşleniyor',
  3: 'Kargoda',
  4: 'Teslim Edildi',
  5: 'İptal Edildi',
};

export const ORDER_STATUS_CLASSES: Record<number, string> = {
  1: 'bg-gray-100 text-gray-700',
  2: 'bg-blue-50 text-blue-700',
  3: 'bg-amber-50 text-amber-700',
  4: 'bg-green-50 text-green-700',
  5: 'bg-red-50 text-red-600',
};

export const PAYMENT_STATUS_LABELS: Record<number, string> = {
  1: 'Ödeme Bekliyor',
  2: 'Ödendi',
  3: 'Ödeme Başarısız',
};

export const PAYMENT_STATUS_CLASSES: Record<number, string> = {
  1: 'bg-amber-50 text-amber-700',
  2: 'bg-green-50 text-green-700',
  3: 'bg-red-50 text-red-600',
};
