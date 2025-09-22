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

// GET /orders (opcionalmente ?status=PENDING|IN_PROCESS|DISPENSED)
export const fetchOrders = (status?: ApiOrder['status']) =>
  jfetch<ApiOrder[]>(status ? `/orders?status=${status}` : '/orders');

// POST /sync/pending y /sync/in-process (devolvemos suma)
export async function syncSnowflake(): Promise<{ synced: number }> {
  const [p, i] = await Promise.all([
    jfetch<ApiOrder[]>('/sync/pending', { method: 'POST' }),
    jfetch<ApiOrder[]>('/sync/in-process', { method: 'POST' }),
  ]);
  return { synced: (p?.length || 0) + (i?.length || 0) };
}

// POST /orders/{id}/scan-ndc { ndc }
export const scanNDC = (orderId: number, ndc: string) =>
  jfetch<ApiOrder>(`/orders/${orderId}/scan-ndc`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ndc }),
  });

// POST /orders/{id}/dispense { ndc }
export const dispense = (orderId: number, ndc: string) =>
  jfetch(`/orders/${orderId}/dispense`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ndc }),
  });
