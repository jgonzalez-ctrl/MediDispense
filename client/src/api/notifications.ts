import { jfetch } from "../api";

// Notification types
export interface LowStockNotification {
  id: string;
  medicationName: string;
  location: string;
  currentStock: number;
  minStockLevel: number;
  severity: 'low' | 'critical';
}

export interface UnassignedMedicationNotification {
  id: string;
  patientId: string;
  vaccineName: string;
  orderDate: Date;
  isExternal: boolean;
  daysSinceOrder: number;
}

export interface NotificationSummary {
  lowStockCount: number;
  criticalStockCount: number;
  unassignedOrdersCount: number;
  oldUnassignedOrdersCount: number;
}

// API functions
export const getLowStockNotifications = () =>
  jfetch<LowStockNotification[]>("/api/notifications/low-stock");

export const getUnassignedMedicationNotifications = () =>
  jfetch<UnassignedMedicationNotification[]>("/api/notifications/unassigned-medications");

export const getNotificationSummary = () =>
  jfetch<NotificationSummary>("/api/notifications/summary");