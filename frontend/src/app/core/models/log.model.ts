export interface AuditLog {
  id: number;
  userEmail: string | null;
  action: string;
  entityName: string;
  entityId: number;
  details: string | null;
  createdDate: string;
}

export interface LoginHistory {
  id: number;
  userEmail: string;
  ipAddress: string;
  userAgent: string | null;
  isSuccessful: boolean;
  failureReason: string | null;
  createdDate: string;
}
