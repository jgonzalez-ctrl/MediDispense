import { ORDER_STATUS, type OrderStatus } from '@shared/schema';

// src/api.ts - Updated to match Drizzle schema
export type ApiOrder = {
  id: string;
  patientId: string;
  patientName?: string; // Derived from lastName + firstName
  lastName?: string | null;
  firstName?: string | null;
  dob?: string | null;
  sex?: string | null;
  address?: string | null;
  vaccineName: string;
  ndc?: string | null;
  quantity: number;
  refills: number;
  refillsRemaining?: number; // Derived field
  status: OrderStatus;
  prescriber?: string | null;
  medCreatedBy?: string | null;
  orderDate: string;
  dueDate?: string | null;
  notes?: string | null;
  appointmentDate?: string | null;
  comments?: string | null;
  commentAuthor?: string | null;
  insurancePrimary?: string | null;
  insuranceSecondary?: string | null;
  lastVisitDate?: string | null;
  lastVisitBilledName?: string | null;
  lastAppointmentId?: string | null;
  patientPhoto?: string | null;
  idCardIssuedDate?: string | null;
  careManagerComment?: string | null;
  careManagerCommentType?: string | null;
  careManagerCommentDate?: string | null;
  careManagerCommentBy?: string | null;
  isUrgent?: boolean; // Derived: true when careManagerCommentType is 'appointment_scheduled'
};

// Export shared status values for use in frontend
export { ORDER_STATUS };

export async function jfetch<T>(url: string, init?: RequestInit): Promise<T> {
  const r = await fetch(url, init);
  const ct = (r.headers.get('content-type') || '').toLowerCase();
  if (!ct.includes('application/json')) {
    const text = await r.text().catch(() => '');
    throw new Error(`Expected JSON at ${url}. Body: ${text.slice(0, 200)}`);
  }
  if (!r.ok) {
    const text = await r.text().catch(() => '');
    throw new Error(`HTTP ${r.status} at ${url}: ${text || r.statusText}`);
  }
  return r.json();
}

// GET /api/orders (optionally ?status=PENDING|IN_PROCESS|DISPENSED, scope=week|nextWeek|thisMonth|nextMonth|all)
export const fetchOrders = (status?: ApiOrder['status'], scope?: 'week' | 'nextWeek' | 'thisMonth' | 'nextMonth' | 'all') => {
  const params = new URLSearchParams();
  if (status) params.set('status', status);
  if (scope) params.set('scope', scope);
  const queryString = params.toString();
  return jfetch<ApiOrder[]>(queryString ? `/api/orders?${queryString}` : '/api/orders');
};

// POST /api/sync/external - sync external orders from Snowflake
export async function syncSnowflake(): Promise<{ synced: number; medicationsCreated: number; inventoryItemsCreated: number }> {
  const response = await jfetch<{ success: boolean; newOrdersCreated: number; totalExternal: number; medicationsCreated: number; inventoryItemsCreated: number; message: string }>('/api/sync/external', { method: 'POST' });
  return { 
    synced: response.totalExternal,
    medicationsCreated: response.medicationsCreated,
    inventoryItemsCreated: response.inventoryItemsCreated
  };
}

// Get injection status for all patients
export async function getPatientInjectionStatus(): Promise<Record<string, { hasUpcoming: boolean; hasMissed: boolean; upcomingCount: number; missedCount: number }>> {
  return jfetch<Record<string, { hasUpcoming: boolean; hasMissed: boolean; upcomingCount: number; missedCount: number }>>('/api/injection-schedules/patient-status');
}

// POST /api/orders/{id}/scan-ndc { ndc }
export const scanNDC = (orderId: string, ndc: string) =>
  jfetch<ApiOrder>(`/api/orders/${orderId}/scan-ndc`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ndc }),
  });

// POST /api/orders/{id}/manual-ndc { ndc, pharmacistId, overrideReason? }
export const manualNdcEntry = (orderId: string, ndc: string, pharmacistId: string, overrideReason?: string) =>
  jfetch<{
    success: boolean;
    scanLog?: any;
    order?: ApiOrder;
    error?: string;
    stockVerified?: boolean;
    message?: string;
  }>(`/api/orders/${orderId}/manual-ndc`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ndc, pharmacistId, overrideReason }),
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

// Dispensed medications tracking
export const fetchDispensedMedicationsReport = (startDate?: string, endDate?: string) => {
  const params = new URLSearchParams();
  if (startDate) params.append('startDate', startDate);
  if (endDate) params.append('endDate', endDate);
  
  return jfetch<Array<{
    medicationId: string;
    medicationName: string;
    ndc: string;
    totalDispensed: number;
    patientsServed: number;
    lastDispensed: Date;
    averagePerPatient: number;
  }>>(`/api/reports/dispensed-medications?${params.toString()}`);
};

export const fetchPatientMedicationHistory = (patientId: string) =>
  jfetch<Array<{
    orderId: string;
    medicationName: string;
    ndc: string;
    quantity: number;
    dispensedDate: Date;
    location: string;
    lotNumber?: string;
  }>>(`/api/reports/patient/${patientId}/medication-history`);

export const fetchDispensedMedicationsByDate = (startDate: string, endDate: string) =>
  jfetch<Array<{
    date: string;
    medicationName: string;
    patientsServed: number;
    totalUnitsDispensed: number;
    uniqueMedications: number;
  }>>(`/api/reports/dispensed-by-date?startDate=${startDate}&endDate=${endDate}`);

// Update appointment date for an order
export const updateAppointment = (orderId: string, appointmentDate: string | null) =>
  jfetch<ApiOrder>(`/api/orders/${orderId}/appointment`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ appointmentDate }),
  });

// Update comments for an order
export const updateComments = (orderId: string, comments: string, author: string) =>
  jfetch<ApiOrder>(`/api/orders/${orderId}/comments`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ comments, author }),
  });

// Update insurance for an order
export const updateInsurance = (orderId: string, insurancePrimary: string | null, insuranceSecondary: string | null) =>
  jfetch<ApiOrder>(`/api/orders/${orderId}/insurance`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ insurancePrimary, insuranceSecondary }),
  });

// Upload patient photo for ID card
export const uploadPatientPhoto = (orderId: string, photoData: string) =>
  jfetch<ApiOrder>(`/api/orders/${orderId}/patient-photo`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ photoData }),
  });

// Mark ID card as issued
export const issueIdCard = (orderId: string) =>
  jfetch<ApiOrder>(`/api/orders/${orderId}/issue-id-card`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });

// Sync appointments from Snowflake to orders
export const syncAppointments = () =>
  jfetch<{
    success: boolean;
    message: string;
    snowflakeAppointments: number;
    ordersChecked: number;
    ordersUpdated: number;
  }>('/api/orders/sync-appointments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });

// Get prepared orders for Reschedule module
export const getRescheduleOrders = () =>
  jfetch<Array<any>>('/api/reschedule/orders');

// Update appointment date for an order (reschedule)
export const updateOrderAppointmentDate = (orderId: string, appointmentDate: string) =>
  jfetch<any>(`/api/reschedule/orders/${orderId}/appointment`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ appointmentDate }),
  });

// Get available appointments from Snowflake grouped by patient
export type SnowflakeAppointment = {
  patientId: string;
  appointmentDate: string;
  appointmentType: string | null;
  provider: string | null;
  checkInDateTime: string | null;
  appointmentStatus: string | null;
};

export const getAvailableAppointments = () =>
  jfetch<Record<string, SnowflakeAppointment[]>>('/api/reschedule/available-appointments');
