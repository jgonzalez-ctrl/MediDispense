import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, CheckCircle, AlertCircle, Clock, Bell } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { hasCapability } from "@/lib/capabilities";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface InjectionSchedule {
  id: string;
  orderId: string;
  patientId: string;
  patientName: string | null;
  medicationName: string;
  injectionNumber: number;
  scheduledDate: string;
  completedDate: string | null;
  checkInTime: string | null;
  status: string;
  administeredBy: string | null;
  notes: string | null;
}

interface InjectionNotification {
  id: string;
  scheduleId: string;
  notificationType: string;
  recipientType: string;
  recipientContact: string;
  method: string;
  status: string;
  sentAt: string | null;
  createdAt: string;
  errorMessage: string | null;
}

export default function InjectionSchedules() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedSchedule, setSelectedSchedule] = useState<InjectionSchedule | null>(null);
  
  const canCheckIn = hasCapability(user?.role, 'addNdc') || user?.role === 'nurse' || user?.role === 'care_manager';
  const canComplete = hasCapability(user?.role, 'dispense') || user?.role === 'nurse' || user?.role === 'care_manager';
  
  const { data: upcomingSchedules = [], isLoading: loadingUpcoming } = useQuery<InjectionSchedule[]>({
    queryKey: ['/api/injection-schedules/upcoming'],
  });
  
  const { data: missedSchedules = [], isLoading: loadingMissed } = useQuery<InjectionSchedule[]>({
    queryKey: ['/api/injection-schedules/missed'],
  });
  
  const { data: notifications = [], isLoading: loadingNotifications } = useQuery<InjectionNotification[]>({
    queryKey: ['/api/injection-schedules/notifications'],
  });
  
  const handleCheckIn = async (scheduleId: string) => {
    setButtonLoading(scheduleId, 'checkin', true);
    try {
      await apiRequest('POST', `/api/injection-schedules/${scheduleId}/check-in`);
      
      await queryClient.invalidateQueries({ queryKey: ['/api/injection-schedules/upcoming'] });
      await queryClient.invalidateQueries({ queryKey: ['/api/injection-schedules/missed'] });
      
      toast({
        title: "Patient Checked In",
        description: "Patient has been successfully checked in for their injection.",
      });
    } catch (error) {
      toast({
        title: "Check-in Failed",
        description: error instanceof Error ? error.message : "Failed to check in patient",
        variant: "destructive",
      });
    } finally {
      setButtonLoading(scheduleId, 'checkin', false);
    }
  };
  
  const handleComplete = async (scheduleId: string, notes?: string) => {
    setButtonLoading(scheduleId, 'complete', true);
    try {
      await apiRequest('POST', `/api/injection-schedules/${scheduleId}/complete`, { notes });
      
      await queryClient.invalidateQueries({ queryKey: ['/api/injection-schedules/upcoming'] });
      await queryClient.invalidateQueries({ queryKey: ['/api/injection-schedules/missed'] });
      
      toast({
        title: "Injection Completed",
        description: "Injection has been marked as administered.",
      });
      
      setSelectedSchedule(null);
    } catch (error) {
      toast({
        title: "Failed to Complete",
        description: error instanceof Error ? error.message : "Failed to complete injection",
        variant: "destructive",
      });
    } finally {
      setButtonLoading(scheduleId, 'complete', false);
    }
  };
  
  const [loadingButtons, setLoadingButtons] = useState<Set<string>>(new Set());
  
  const isButtonLoading = (scheduleId: string, action: string) => {
    return loadingButtons.has(`${scheduleId}-${action}`);
  };
  
  const setButtonLoading = (scheduleId: string, action: string, loading: boolean) => {
    setLoadingButtons(prev => {
      const key = `${scheduleId}-${action}`;
      const next = new Set(prev);
      if (loading) {
        next.add(key);
      } else {
        next.delete(key);
      }
      return next;
    });
  };
  
  const getStatusBadge = (status: string) => {
    const variants: Record<string, { color: string; label: string }> = {
      scheduled: { color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400', label: 'Scheduled' },
      completed: { color: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400', label: 'Completed' },
      missed: { color: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400', label: 'Missed / No-Show' },
      rescheduled: { color: 'bg-amber-100 text-amber-800 dark:bg-amber-900/20 dark:text-amber-400', label: 'Rescheduled' },
      overdue: { color: 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400', label: 'Overdue' },
      no_show: { color: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400', label: 'No-Show' },
      in_process: { color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400', label: 'In Process' },
    };
    
    const variant = variants[status] || variants.scheduled;
    return <Badge className={variant.color}>{variant.label}</Badge>;
  };
  
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };
  
  const formatTime = (date: string) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  };
  
  const getNotificationMessage = (notification: InjectionNotification) => {
    const type = notification.notificationType;
    if (type === '7_days_before') {
      return notification.recipientType === 'patient' 
        ? 'Recordatorio de 7 días enviado al paciente'
        : 'Recordatorio de 7 días enviado al equipo clínico';
    } else if (type === 'same_day') {
      return 'Recordatorio del día enviado al paciente';
    } else if (type === 'no_show') {
      return 'Alerta de no-show enviada al equipo clínico';
    }
    return 'Notificación enviada';
  };
  
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-page-title">Injection Schedules</h1>
        <p className="text-muted-foreground">Apretude & Cabenuva Injection Management</p>
      </div>
      
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Upcoming Injections
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loadingUpcoming ? (
              <p className="text-muted-foreground">Loading...</p>
            ) : upcomingSchedules.length === 0 ? (
              <p className="text-muted-foreground">No upcoming injections</p>
            ) : (
              <div className="space-y-4">
                {upcomingSchedules.map((schedule) => (
                  <div 
                    key={schedule.id} 
                    className="border rounded-lg p-4 space-y-2"
                    data-testid={`schedule-upcoming-${schedule.id}`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium" data-testid={`text-patient-${schedule.id}`}>
                          {schedule.patientName || schedule.patientId}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {schedule.medicationName} - Injection #{schedule.injectionNumber}
                        </p>
                      </div>
                      {getStatusBadge(schedule.status)}
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      {formatDate(schedule.scheduledDate)}
                    </div>
                    
                    {schedule.checkInTime && (
                      <div className="text-sm text-green-600">
                        ✓ Checked in at {new Date(schedule.checkInTime).toLocaleTimeString()}
                      </div>
                    )}
                    
                    <div className="flex gap-2 pt-2">
                      {canCheckIn && !schedule.checkInTime && (
                        <Button 
                          size="sm" 
                          variant="secondary"
                          onClick={() => handleCheckIn(schedule.id)}
                          disabled={isButtonLoading(schedule.id, 'checkin')}
                          data-testid={`button-checkin-${schedule.id}`}
                        >
                          <CheckCircle className="h-4 w-4 mr-1" />
                          {isButtonLoading(schedule.id, 'checkin') ? 'Checking in...' : 'Check In'}
                        </Button>
                      )}
                      {canComplete && schedule.checkInTime && (
                        <Button 
                          size="sm"
                          onClick={() => handleComplete(schedule.id)}
                          disabled={isButtonLoading(schedule.id, 'complete')}
                          data-testid={`button-complete-${schedule.id}`}
                        >
                          {isButtonLoading(schedule.id, 'complete') ? 'Completing...' : 'Mark as Administered'}
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-red-600" />
              Missed Injections
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loadingMissed ? (
              <p className="text-muted-foreground">Loading...</p>
            ) : missedSchedules.length === 0 ? (
              <p className="text-muted-foreground">No missed injections</p>
            ) : (
              <div className="space-y-4">
                {missedSchedules.map((schedule) => (
                  <div 
                    key={schedule.id} 
                    className="border border-red-200 rounded-lg p-4 space-y-2 bg-red-50 dark:bg-red-950/10"
                    data-testid={`schedule-missed-${schedule.id}`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium" data-testid={`text-patient-missed-${schedule.id}`}>
                          {schedule.patientName || schedule.patientId}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {schedule.medicationName} - Injection #{schedule.injectionNumber}
                        </p>
                      </div>
                      {getStatusBadge(schedule.status)}
                    </div>
                    
                    <div className="flex items-center gap-2 text-sm text-red-600">
                      <AlertCircle className="h-4 w-4" />
                      Was scheduled for {formatDate(schedule.scheduledDate)}
                    </div>
                    
                    <p className="text-sm text-muted-foreground">
                      Follow up required with patient
                    </p>
                    
                    <div className="flex gap-2 pt-2">
                      {canComplete && (
                        <Button 
                          size="sm"
                          variant="outline"
                          onClick={() => handleComplete(schedule.id, 'Late administration - patient rescheduled')}
                          disabled={isButtonLoading(schedule.id, 'complete')}
                          data-testid={`button-complete-missed-${schedule.id}`}
                        >
                          {isButtonLoading(schedule.id, 'complete') ? 'Completing...' : 'Mark as Completed'}
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-blue-600" />
            Notificaciones del Día
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loadingNotifications ? (
            <p className="text-muted-foreground">Cargando...</p>
          ) : notifications.length === 0 ? (
            <p className="text-muted-foreground">No hay notificaciones para hoy</p>
          ) : (
            <div className="space-y-3">
              {notifications.map((notification) => (
                <div 
                  key={notification.id} 
                  className="border rounded-lg p-3 space-y-1 bg-blue-50 dark:bg-blue-950/10"
                  data-testid={`notification-${notification.id}`}
                >
                  <div className="flex justify-between items-start">
                    <p className="text-sm font-medium">{getNotificationMessage(notification)}</p>
                    <Badge variant="secondary" className="text-xs">{formatTime(notification.sentAt || notification.createdAt)}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">ID de schedule: {notification.scheduleId}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
