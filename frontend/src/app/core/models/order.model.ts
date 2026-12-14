export enum OrderStatus {
  New = 1,
  Processing = 2,
  Shipped = 3,
  Delivered = 4,
  Cancelled = 5,
}

export interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  imageUrl: string | null;
  storeName: string;
  quantity: number;
  price: number;
  status: OrderStatus;
}

export interface Order {
  id: number;
  customerId: number;
  customerName: string;
  totalAmount: number;
  status: OrderStatus;
  createdDate: string;
  recipientName: string;
  phoneNumber: string;
  city: string;
  district: string;
  addressLine: string;
  postalCode: string | null;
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

// durum yalnızca ileri gider; teslim edilen ya da iptal edilen sipariş değişmez
export function nextStatuses(current: OrderStatus): OrderStatus[] {
  if (current === OrderStatus.Delivered || current === OrderStatus.Cancelled) return [];
  return [OrderStatus.Processing, OrderStatus.Shipped, OrderStatus.Delivered, OrderStatus.Cancelled]
    .filter(status => status > current);
}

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
