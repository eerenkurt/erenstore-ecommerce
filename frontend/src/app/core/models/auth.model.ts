export type Role = 'Customer' | 'Seller' | 'Admin';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  password: string;
}

export interface ResetPasswordRequest {
  email: string;
  token: string;
  newPassword: string;
}

export interface Session {
  accessToken: string;
  expiresAt: string;
  refreshToken: string;
}

export interface CurrentUser {
  id: number;
  email: string;
  role: Role;
  firstName: string;
  lastName: string;
}
