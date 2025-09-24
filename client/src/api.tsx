import { ORDER_STATUS, type OrderStatus } from '@shared/schema';

// src/api.ts - Updated to match Drizzle schema
export type ApiOrder = {
  id: string;
  patientId: string;
  vaccineName: string;
  ndc?: string | null;
  quantity: number;
  refills: number;
  status: OrderStatus;
  prescriber?: string | null;
  orderDate: string;
  dueDate?: string | null;
  notes?: string | null;
};

// Export shared status values for use in frontend
export { ORDER_STATUS };

export async function jfetch<T>(url: string, init?: RequestInit): Promise<T> {
  const r = await fetch(url, init);
  const ct = (r.headers.get('content-type') || '').toLowerCase();
  if (!ct.includes('application/json')) {
    const text = await r.text().catch(() => '');
    throw new Error(`Esperaba JSON en ${url}. Body: ${text.slice(0, 200)}`);
  }
  if (!r.ok) {
    const text = await r.text().catch(() => '');
    throw new Error(`HTTP ${r.status} en ${url}: ${text || r.statusText}`);
  }
  return r.json();
}

// GET /api/orders (opcionalmente ?status=PENDING|IN_PROCESS|DISPENSED)
export const fetchOrders = (status?: ApiOrder['status']) =>
  jfetch<ApiOrder[]>(status ? `/api/orders?status=${status}` : '/api/orders');

// POST /api/sync/external - sync external orders from Snowflake
export async function syncSnowflake(): Promise<{ synced: number; medicationsCreated: number; inventoryItemsCreated: number }> {
  const response = await jfetch<{ success: boolean; newOrdersCreated: number; totalExternal: number; medicationsCreated: number; inventoryItemsCreated: number; message: string }>('/api/sync/external', { method: 'POST' });
  return { 
    synced: response.totalExternal,
    medicationsCreated: response.medicationsCreated,
    inventoryItemsCreated: response.inventoryItemsCreated
  };
}

// POST /api/orders/{id}/scan-ndc { ndc }
export const scanNDC = (orderId: string, ndc: string) =>
  jfetch<ApiOrder>(`/api/orders/${orderId}/scan-ndc`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ndc }),
  });

// POST /api/orders/{id}/dispense { ndc }
export const dispense = (orderId: string, ndc: string) =>
  jfetch(`/api/orders/${orderId}/dispense`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ndc }),
  });

// Statistics
export const fetchNdcStatistics = () => 
  jfetch<{
    totalMedications: number;
    medicationsWithNdc: number;
    medicationsWithoutNdc: number;
    percentageAssigned: number;
  }>('/api/statistics/ndc');

// Inventory management
export const fetchInventory = () => 
  jfetch<Array<{
    id: string;
    medicationId: string;
    location: string;
    currentStock: number;
    minStockLevel: number;
    maxStockLevel: number;
    lastUpdated: Date;
  }>>('/api/inventory');

export const refillInventory = (inventoryId: string, quantity: number, userId?: string, reason?: string) =>
  jfetch<{
    success: boolean;
    movement: any;
    inventory: any;
    message: string;
  }>(`/api/inventory/${inventoryId}/refill`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ quantity, userId, reason })
  });

export const fetchInventoryMovements = (inventoryId: string) =>
  jfetch<Array<{
    id: string;
    inventoryId: string;
    medicationId: string;
    movementType: string;
    quantity: number;
    previousStock: number;
    newStock: number;
    reason: string;
    performedBy: string;
    createdAt: Date;
  }>>(`/api/inventory/${inventoryId}/movements`);
