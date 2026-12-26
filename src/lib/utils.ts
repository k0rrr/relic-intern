import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const numberFormat = new Intl.NumberFormat('ja-JP');
export const formatNumber = (value: number) => numberFormat.format(value);
export const formatYen = (value: number) => `${formatNumber(value)}円`;

export function formatRelativeDate(iso: string) {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days <= 0) return '今日';
  if (days < 7) return `${days}日前`;
  if (days < 31) return `${Math.floor(days / 7)}週間前`;
  return new Date(iso).toLocaleDateString('ja-JP');
}

/** ログイン後の戻り先。外部サイトへ飛ばされないようアプリ内パスだけ許可する */
export function safeNextPath(next: string | null, fallback = '/map') {
  return next && /^\/(?![/\\])/.test(next) ? next : fallback;
}

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('ja-JP', { month: 'long', day: 'numeric' });

/** その地域の日付での YYYY-MM-DD */
export const toDateInput = (date: Date) =>
  [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
