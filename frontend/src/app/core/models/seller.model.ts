export enum SellerStatus {
  Pending = 1,
  Approved = 2,
  Rejected = 3,
  Suspended = 4,
}

export const SELLER_STATUS_LABELS: Record<SellerStatus, string> = {
  [SellerStatus.Pending]: 'Onay bekliyor',
  [SellerStatus.Approved]: 'Onaylı',
  [SellerStatus.Rejected]: 'Reddedildi',
  [SellerStatus.Suspended]: 'Askıda',
};

// herkese açık mağaza sayfasında görünen bilgiler
export interface Store {
  id: number;
  storeName: string;
  supportLine: string | null;
  createdDate: string;
}

export interface SellerApplication {
  storeName: string;
  taxNumber: string;
  taxOffice: string;
  contactEmail: string;
  contactPhone: string;
  supportLine?: string;
}

export interface Seller extends SellerApplication {
  id: number;
  userId: number;
  ownerName: string;
  ownerEmail: string;
  status: SellerStatus;
  createdDate: string;
}
