import { CurrentUser } from '../models/auth.model';

const CLAIMS = 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims';
const ROLE_CLAIM = 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role';

export function decodeToken(token: string): CurrentUser | null {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    // atob binary string döndürür; Türkçe karakterler için UTF-8 olarak çözmek gerekir
    const bytes = Uint8Array.from(atob(payload), c => c.charCodeAt(0));
    const claims = JSON.parse(new TextDecoder().decode(bytes));
    return {
      id: Number(claims[`${CLAIMS}/nameidentifier`]),
      email: claims[`${CLAIMS}/emailaddress`],
      firstName: claims[`${CLAIMS}/givenname`],
      lastName: claims[`${CLAIMS}/surname`],
      role: claims[ROLE_CLAIM],
    };
  } catch {
    return null;
  }
}
