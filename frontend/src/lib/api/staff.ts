import { request } from './http';
import { toBillSession, toDailyReport, toKitchenOrder, toTableStatus } from './adapters';
import type { BillResponse, DailyReport, DailyReportResponse, LoginResponse, KitchenOrder, OrderItemResponse, OrderResponse, OrderStatus, PaymentMethod, PaymentResponse, UpdateStatusRequest, TableStatus, TableStatusResponse, MonthlyReport, MonthlyReportResponse } from '../types';

export function login(username: string, password: string): Promise<LoginResponse> {
  return request<LoginResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password })
  });
}

export async function getKitchenOrders(): Promise<KitchenOrder[]> {
  const response = await request<OrderResponse[]>('/api/kitchen/orders');
  return response.map(toKitchenOrder);
}

export function updateOrderItemStatus(id: number, status: OrderStatus): Promise<OrderItemResponse> {
  const body: UpdateStatusRequest = { status };
  return request<OrderItemResponse>(`/api/kitchen/order-items/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify(body)
  });
}

export async function getBill(tableCode: string): Promise<import('../types').DiningSession> {
  const response = await request<BillResponse>(`/api/cashier/tables/${encodeURIComponent(tableCode)}/bill`);
  return toBillSession(response);
}

export function payBill(
  tableCode: string,
  receivedAmount: number,
  method: PaymentMethod = 'Cash',
  loyaltyCardNumber?: string
): Promise<PaymentResponse> {
  return request<PaymentResponse>('/api/cashier/payments', {
    method: 'POST',
    body: JSON.stringify({ tableCode, receivedAmount, method, loyaltyCardNumber })
  });
}

export async function getDailyReport(date?: string, branchId?: number): Promise<DailyReport> {
  const query = new URLSearchParams();
  if (date) query.set('date', date);
  if (branchId !== undefined) query.set('branchId', String(branchId));
  const suffix = query.toString() ? `?${query.toString()}` : '';
  const response = await request<DailyReportResponse>(`/api/reports/daily${suffix}`);
  return toDailyReport(response);
}

export async function getTables(): Promise<TableStatus[]> {
  const response = await request<TableStatusResponse[]>('/api/cashier/tables');
  return response.map(toTableStatus);
}

export async function getMonthlyReport(month?: string, branchId?: number): Promise<MonthlyReport> {
  const query = new URLSearchParams();
  if (month) query.set('month', month);
  if (branchId !== undefined) query.set('branchId', String(branchId));
  const suffix = query.toString() ? `?${query.toString()}` : '';
  return request<MonthlyReportResponse>(`/api/reports/monthly${suffix}`);
}
