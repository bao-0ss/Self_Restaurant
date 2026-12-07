import type { CartItem } from './types';

export const money = (value: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(value);
export const timeAgo = (date: string) => {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 60000));
  return minutes < 1 ? 'vừa xong' : `${minutes} phút trước`;
};
export const cartTotal = (cart: CartItem[]) => cart.reduce((total, item) => total + item.price * item.quantity, 0);
export const cn = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(' ');
export const isoDate = (date = new Date()) => date.toISOString().slice(0, 10);
export const isoMonth = (date = new Date()) => date.toISOString().slice(0, 7);
export const formatNumber = (value: number, digits = 2) => new Intl.NumberFormat('vi-VN', { maximumFractionDigits: digits }).format(value);
export const formatDate = (date: string) => new Date(date).toLocaleDateString('vi-VN');
export const formatTime = (date: string) => new Date(date).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
export const duration = (date: string) => {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 60000));
  return minutes < 60 ? `${minutes} phút` : `${Math.floor(minutes / 60)} giờ ${minutes % 60} phút`;
};
export const initials = (name: string) => name.trim().split(/\s+/).slice(-2).map((part) => part[0]?.toUpperCase() ?? '').join('') || 'S';
export const errorMessage = (error: unknown, fallback: string) => error instanceof Error ? error.message : fallback;
