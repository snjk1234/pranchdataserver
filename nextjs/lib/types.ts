export type UserStatus = 'الافتتاح قريبا' | 'يعمل' | 'مغلق مؤقتا' | 'مغلق نهائياً';

export interface ServerData {
  id: number;
  رقم_الفرع: string;
  اسم_الفرع_ar: string;
  اسم_الفرع_en: string;
  اسم_اليوزر: string;
  Passe: string;
  تاريخ_الانشاء: string;
  حالة_اليوزر: UserStatus;
}

export interface ServerDataInsert {
  رقم_الفرع: string;
  اسم_الفرع_ar: string;
  اسم_الفرع_en: string;
  اسم_اليوزر: string;
  Passe: string;
  حالة_اليوزر: UserStatus;
}

export interface ServerDataUpdate extends Partial<ServerDataInsert> {
  id: number;
}

export const USER_STATUSES: UserStatus[] = [
  'الافتتاح قريبا',
  'يعمل',
  'مغلق مؤقتا',
  'مغلق نهائياً'
];

export const MASKED_PASSWORD = '••••••••';

export function isValidStatus(status: string): status is UserStatus {
  return USER_STATUSES.includes(status as UserStatus);
}