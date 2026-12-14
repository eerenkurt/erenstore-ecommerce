import { HttpErrorResponse } from '@angular/common/http';

// API hataları { code, message } biçiminde döner; sunucuya ulaşılamazsa message olmaz
export function errorMessage(error: unknown, fallback = 'Bir sorun oluştu. Lütfen tekrar deneyin.'): string {
  if (!(error instanceof HttpErrorResponse)) return fallback;
  if (error.status === 0 || error.status === 504) return 'Sunucuya ulaşılamıyor. Bağlantınızı kontrol edin.';
  return error.error?.message ?? fallback;
}

export function errorCode(error: unknown): string | null {
  return error instanceof HttpErrorResponse ? (error.error?.code ?? null) : null;
}
