// src/api.ts
export type ApiOrder = {
  id: number;
  patient_id: string;
  created_by?: string | null;
  prescriber?: string | null;
  medication_name: string;
  administered_expiration_date?: string | null;
  created_datetime: string;
  ndc?: string | null;
  status: 'PENDING' | 'IN_PROCESS' | 'DISPENSED';
};

async function jfetch<T>(url: string, init?: RequestInit): Promise<T> {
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
export async function syncSnowflake(): Promise<{ synced: number }> {
  const response = await jfetch<{ success: boolean; newOrdersCreated: number; totalExternal: number; message: string }>('/api/sync/external', { method: 'POST' });
  return { synced: response.totalExternal };
}

// POST /api/orders/{id}/scan-ndc { ndc }
export const scanNDC = (orderId: number, ndc: string) =>
  jfetch<ApiOrder>(`/api/orders/${orderId}/scan-ndc`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ndc }),
  });

// POST /api/orders/{id}/dispense { ndc }
export const dispense = (orderId: number, ndc: string) =>
  jfetch(`/api/orders/${orderId}/dispense`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ndc }),
  });
