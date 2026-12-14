export const USER_TYPE_LABELS: Record<number, string> = { 1: 'Yönetici', 2: 'Satıcı', 3: 'Müşteri' };

export interface UserProfile {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string | null;
  userType: number;
  createdDate: string;
}

export interface UpdateProfileRequest {
  firstName: string;
  lastName: string;
  phoneNumber: string | null;
}

export interface UserListItem {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  userType: number;
  isActive: boolean;
  isEmailConfirmed: boolean;
  createdDate: string;
}
