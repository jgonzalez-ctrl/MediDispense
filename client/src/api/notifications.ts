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
  unreadCount: number;
  criticalStockCount: number;
}

export interface SystemNotification {
  id: string;
  userId: string | null;
  type: string;
  title: string;
  message: string;
  orderId: string | null;
  patientId: string | null;
  actionUrl: string | null;
  isRead: boolean;
  createdBy: string | null;
  createdAt: string;
}

// API functions
export const getLowStockNotifications = () =>
  jfetch<LowStockNotification[]>("/api/notifications/low-stock");

export const getUnassignedMedicationNotifications = () =>
  jfetch<UnassignedMedicationNotification[]>("/api/notifications/unassigned-medications");

export const getNotificationSummary = () =>
  jfetch<NotificationSummary>("/api/notifications/summary");

export const getSystemNotifications = (unreadOnly: boolean = false) =>
  jfetch<SystemNotification[]>(`/api/system-notifications?unreadOnly=${unreadOnly}`);

export const markNotificationAsRead = (id: string) =>
  jfetch<SystemNotification>(`/api/system-notifications/${id}/read`, {
    method: 'PATCH'
  });

export const markAllNotificationsAsRead = () =>
  jfetch<{ count: number }>('/api/system-notifications/mark-all-read', {
    method: 'POST'
  });