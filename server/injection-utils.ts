import { InjectionSchedule, Order } from "@shared/schema";

const APRETUDE_CABENUVA_KEYWORDS = ['apretude', 'cabenuva'];

export function isInjectionMedication(medicationName: string): boolean {
  const lowerName = medicationName.toLowerCase();
  return APRETUDE_CABENUVA_KEYWORDS.some(keyword => lowerName.includes(keyword));
}

export function calculateNextInjectionDate(
  injectionNumber: number,
  previousInjectionDate: Date
): Date {
  const nextDate = new Date(previousInjectionDate);
  
  if (injectionNumber === 2) {
    nextDate.setDate(nextDate.getDate() + 30);
  } else if (injectionNumber > 2) {
    nextDate.setDate(nextDate.getDate() + 60);
  }
  
  return nextDate;
}

export function generateInjectionSchedule(
  order: Order,
  startDate: Date,
  numberOfInjections: number = 6
): Array<{
  injectionNumber: number;
  scheduledDate: Date;
}> {
  const schedules: Array<{ injectionNumber: number; scheduledDate: Date }> = [];
  
  schedules.push({
    injectionNumber: 1,
    scheduledDate: new Date(startDate),
  });
  
  for (let i = 2; i <= numberOfInjections; i++) {
    const previousDate = schedules[i - 2].scheduledDate;
    const nextDate = calculateNextInjectionDate(i, previousDate);
    
    schedules.push({
      injectionNumber: i,
      scheduledDate: nextDate,
    });
  }
  
  return schedules;
}

export function getNotificationDate(
  injectionDate: Date,
  notificationType: '7_days_before' | 'same_day'
): Date {
  const notificationDate = new Date(injectionDate);
  
  if (notificationType === '7_days_before') {
    notificationDate.setDate(notificationDate.getDate() - 7);
  }
  
  return notificationDate;
}

export function shouldSendNotification(
  schedule: InjectionSchedule,
  notificationType: '7_days_before' | 'same_day',
  currentDate: Date = new Date()
): boolean {
  if (schedule.status !== 'scheduled') {
    return false;
  }
  
  const notificationDate = getNotificationDate(new Date(schedule.scheduledDate), notificationType);
  
  if (notificationType === '7_days_before') {
    const notificationStart = new Date(notificationDate);
    notificationStart.setHours(0, 0, 0, 0);
    const notificationEnd = new Date(notificationDate);
    notificationEnd.setHours(23, 59, 59, 999);
    
    return currentDate >= notificationStart && currentDate <= notificationEnd;
  } else if (notificationType === 'same_day') {
    const sameDayStart = new Date(schedule.scheduledDate);
    sameDayStart.setHours(0, 0, 0, 0);
    const sameDayEnd = new Date(schedule.scheduledDate);
    sameDayEnd.setHours(23, 59, 59, 999);
    
    return currentDate >= sameDayStart && currentDate <= sameDayEnd;
  }
  
  return false;
}

export function isNoShow(schedule: InjectionSchedule, currentDate: Date = new Date()): boolean {
  if (schedule.status !== 'scheduled') {
    return false;
  }
  
  const scheduledDate = new Date(schedule.scheduledDate);
  scheduledDate.setHours(23, 59, 59, 999);
  
  return currentDate > scheduledDate;
}
