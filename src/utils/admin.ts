export const ADMIN_EMAIL = 'tarunkarma98@gmail.com';

export function isAdminUser(email?: string | null): boolean {
  if (typeof email !== 'string') {
    return false;
  }
  return email.trim().toLowerCase() === ADMIN_EMAIL;
}
