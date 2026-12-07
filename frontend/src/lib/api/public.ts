import { request } from './http';
import { toCurrentOrders, toDiningSession, toMenuItem } from './adapters';
import type { Branch, CreateOrderRequest, DiningSession, KioskStateResponse, MenuItem, MenuResponse, OrderResponse } from '../types';

export function getBranches(): Promise<Branch[]> {
  return request<Branch[]>('/api/branches');
}

export async function getMenu(branchId = 1): Promise<MenuItem[]> {
  const response = await request<MenuResponse[]>(`/api/branches/${branchId}/menu/today`);
  return response.map(toMenuItem);
}

export async function getKioskState(tableCode: string): Promise<DiningSession> {
  const response = await request<KioskStateResponse>(`/api/kiosk/${encodeURIComponent(tableCode)}/state`);
  return toDiningSession(response);
}

export async function getCurrentOrders(tableCode: string): Promise<DiningSession> {
  const response = await request<OrderResponse[]>(`/api/kiosk/${encodeURIComponent(tableCode)}/orders/current`);
  return toCurrentOrders(tableCode, response);
}

export function submitOrder(tableCode: string, requestBody: CreateOrderRequest): Promise<OrderResponse> {
  return request<OrderResponse>(`/api/kiosk/${encodeURIComponent(tableCode)}/orders`, {
    method: 'POST',
    body: JSON.stringify(requestBody)
  });
}
