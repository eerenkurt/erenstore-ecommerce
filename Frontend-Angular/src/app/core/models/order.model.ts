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
  1: 'bg-slate-100 text-slate-700',
  2: 'bg-brand-50 text-brand-700',
  3: 'bg-brand-100 text-brand-800',
  4: 'bg-slate-900 text-white',
  5: 'bg-red-50 text-red-600',
};

export const PAYMENT_STATUS_LABELS: Record<number, string> = {
  1: 'Ödeme Bekliyor',
  2: 'Ödendi',
  3: 'Ödeme Başarısız',
};

export const PAYMENT_STATUS_CLASSES: Record<number, string> = {
  1: 'bg-slate-100 text-slate-600',
  2: 'bg-brand-50 text-brand-800',
  3: 'bg-red-50 text-red-600',
};
