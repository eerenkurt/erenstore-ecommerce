export interface Address {
  id: number;
  title: string;
  recipientName: string;
  phoneNumber: string;
  city: string;
  district: string;
  addressLine: string;
  postalCode?: string;
}

export interface CreateAddressRequest {
  title: string;
  recipientName: string;
  phoneNumber: string;
  city: string;
  district: string;
  addressLine: string;
  postalCode?: string;
}
