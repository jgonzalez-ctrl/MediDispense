import { storage } from "./storage";
import { 
  isInjectionMedication, 
  shouldSendNotification, 
  isNoShow,
  generateInjectionSchedule 
} from "./injection-utils";
import { INJECTION_STATUS, NOTIFICATION_TYPE, type InjectionSchedule } from "@shared/schema";

export class InjectionNotificationService {
  private isRunning = false;
  private intervalId: NodeJS.Timeout | null = null;
  
  start(intervalMs: number = 60 * 60 * 1000) {
    if (this.isRunning) {
      console.log("Injection notification service is already running");
      return;
    }
    
    console.log(`Starting injection notification service (interval: ${intervalMs}ms)`);
    this.isRunning = true;
    
    this.processNotifications();
    
    this.intervalId = setInterval(() => {
      this.processNotifications();
    }, intervalMs);
  }
  
  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isRunning = false;
    console.log("Injection notification service stopped");
  }
  
  async processNotifications() {
    console.log("[NOTIFICATION SERVICE] Processing notifications...");
    const currentDate = new Date();
    
    try {
      const upcomingSchedules = await storage.getUpcomingInjections(10);
      
      for (const schedule of upcomingSchedules) {
        await this.processScheduleNotifications(schedule, currentDate);
      }
      
      await this.processNoShowAlerts(currentDate);
      
      console.log("[NOTIFICATION SERVICE] Processing complete");
    } catch (error) {
      console.error("[NOTIFICATION SERVICE] Error processing notifications:", error);
    }
  }
  
  private async processScheduleNotifications(schedule: InjectionSchedule, currentDate: Date) {
    const existingNotifications = await storage.getNotificationsBySchedule(schedule.id);
    
    const shouldSend7DaysBefore = shouldSendNotification(schedule, '7_days_before', currentDate);
    const shouldSendSameDay = shouldSendNotification(schedule, 'same_day', currentDate);
    
    const has7DaysNotification = existingNotifications.some(
      n => n.notificationType === NOTIFICATION_TYPE.SEVEN_DAYS_BEFORE && n.status === 'sent'
    );
    const hasSameDayNotification = existingNotifications.some(
      n => n.notificationType === NOTIFICATION_TYPE.SAME_DAY && n.status === 'sent'
    );
    
    if (shouldSend7DaysBefore && !has7DaysNotification) {
      await this.createAndSendNotification(
        schedule,
        NOTIFICATION_TYPE.SEVEN_DAYS_BEFORE,
        'patient'
      );
      
      await this.createAndSendNotification(
        schedule,
        NOTIFICATION_TYPE.SEVEN_DAYS_BEFORE,
        'clinical_team'
      );
    }
    
    if (shouldSendSameDay && !hasSameDayNotification) {
      await this.createAndSendNotification(
        schedule,
        NOTIFICATION_TYPE.SAME_DAY,
        'patient'
      );
    }
  }
  
  private async processNoShowAlerts(currentDate: Date) {
    const missedSchedules = await storage.getMissedInjections();
    
    for (const schedule of missedSchedules) {
      const existingNotifications = await storage.getNotificationsBySchedule(schedule.id);
      const hasNoShowAlert = existingNotifications.some(
        n => n.notificationType === NOTIFICATION_TYPE.NO_SHOW
      );
      
      if (!hasNoShowAlert) {
        await this.createAndSendNotification(
          schedule,
          NOTIFICATION_TYPE.NO_SHOW,
          'clinical_team'
        );
        
        await storage.updateInjectionScheduleStatus(
          schedule.id,
          INJECTION_STATUS.MISSED
        );
      }
    }
  }
  
  private async createAndSendNotification(
    schedule: InjectionSchedule,
    notificationType: string,
    recipientType: 'patient' | 'clinical_team'
  ) {
    try {
      const notification = await storage.createInjectionNotification({
        scheduleId: schedule.id,
        notificationType,
        recipientType,
        recipientContact: recipientType === 'patient' 
          ? this.getPatientContact(schedule) 
          : this.getClinicalTeamContact(),
        method: 'sms',
        status: 'pending',
      });
      
      const sent = await this.sendNotification(notification.id, schedule, notificationType, recipientType);
      
      if (sent) {
        await storage.markNotificationSent(notification.id);
        console.log(`[NOTIFICATION] Sent ${notificationType} notification for schedule ${schedule.id}`);
      } else {
        await storage.markNotificationSent(notification.id, 'Failed to send notification');
        console.error(`[NOTIFICATION] Failed to send ${notificationType} notification for schedule ${schedule.id}`);
      }
    } catch (error) {
      console.error("[NOTIFICATION] Error creating/sending notification:", error);
    }
  }
  
  private async sendNotification(
    notificationId: string,
    schedule: InjectionSchedule,
    notificationType: string,
    recipientType: string
  ): Promise<boolean> {
    const message = this.buildNotificationMessage(schedule, notificationType, recipientType);
    
    console.log(`[NOTIFICATION] Created in-app notification: ${message}`);
    
    return true;
  }
  
  private buildNotificationMessage(
    schedule: InjectionSchedule,
    notificationType: string,
    recipientType: string
  ): string {
    const scheduledDate = new Date(schedule.scheduledDate).toLocaleDateString();
    const injectionNumber = schedule.injectionNumber;
    const medicationName = schedule.medicationName;
    
    if (notificationType === NOTIFICATION_TYPE.SEVEN_DAYS_BEFORE) {
      if (recipientType === 'patient') {
        return `Reminder: Your injection #${injectionNumber} for ${medicationName} is scheduled for ${scheduledDate}. Please confirm your appointment.`;
      } else {
        return `Upcoming injection: Patient ${schedule.patientName || schedule.patientId} has injection #${injectionNumber} (${medicationName}) scheduled for ${scheduledDate}.`;
      }
    } else if (notificationType === NOTIFICATION_TYPE.SAME_DAY) {
      return `Today's Reminder: Your ${medicationName} injection (#${injectionNumber}) is scheduled for today. Please arrive on time.`;
    } else if (notificationType === NOTIFICATION_TYPE.NO_SHOW) {
      return `ALERT: Patient ${schedule.patientName || schedule.patientId} missed injection #${injectionNumber} (${medicationName}) scheduled for ${scheduledDate}. Please follow up.`;
    }
    
    return '';
  }
  
  private getPatientContact(schedule: InjectionSchedule): string {
    return `patient-${schedule.patientId}@example.com`;
  }
  
  private getClinicalTeamContact(): string {
    return 'clinical-team@example.com';
  }
}

export const injectionNotificationService = new InjectionNotificationService();
