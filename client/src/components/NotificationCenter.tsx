import { useMutation, useQuery } from "@tanstack/react-query";
import { 
  getSystemNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  getNotificationSummary,
  getLowStockNotifications,
  type SystemNotification,
  type NotificationSummary,
  type LowStockNotification
} from "@/api/notifications";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bell, Package, AlertCircle, CheckCheck, Clock } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { queryClient } from "@/lib/queryClient";
import { useLocation } from "wouter";

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
}

export function NotificationCenter({ isOpen, onClose }: NotificationCenterProps) {
  const [, setLocation] = useLocation();

  // Always call hooks - use enabled option to control fetching
  const { data: summary } = useQuery<NotificationSummary>({
    queryKey: ["/api/notifications/summary"],
    queryFn: getNotificationSummary,
    refetchInterval: 30000,
    enabled: isOpen,
  });

  const { data: systemNotifications = [] } = useQuery<SystemNotification[]>({
    queryKey: ["/api/system-notifications"],
    queryFn: () => getSystemNotifications(false),
    refetchInterval: 30000,
    enabled: isOpen,
  });

  const { data: lowStockNotifications = [] } = useQuery<LowStockNotification[]>({
    queryKey: ["/api/notifications/low-stock"],
    queryFn: getLowStockNotifications,
    refetchInterval: 30000,
    enabled: isOpen,
  });

  const markAsReadMutation = useMutation({
    mutationFn: markNotificationAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/system-notifications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications/summary"] });
    },
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: markAllNotificationsAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/system-notifications"] });
      queryClient.invalidateQueries({ queryKey: ["/api/notifications/summary"] });
    },
  });

  // Early return AFTER hooks
  if (!isOpen) return null;

  const handleNotificationClick = (notification: SystemNotification) => {
    if (!notification.isRead) {
      markAsReadMutation.mutate(notification.id);
    }
    if (notification.actionUrl) {
      setLocation(notification.actionUrl);
      onClose();
    }
  };

  const criticalStockNotifications = lowStockNotifications.filter(n => n.severity === 'critical');
  const totalNotifications = (summary?.unreadCount || 0) + (summary?.criticalStockCount || 0);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <Card className="w-full max-w-4xl max-h-[90vh] mx-4">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              <CardTitle>Notifications</CardTitle>
              {totalNotifications > 0 && (
                <Badge variant="destructive" data-testid="badge-total-notifications">
                  {totalNotifications}
                </Badge>
              )}
            </div>
            <div className="flex gap-2">
              {systemNotifications.some(n => !n.isRead) && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => markAllAsReadMutation.mutate()}
                  disabled={markAllAsReadMutation.isPending}
                  data-testid="button-mark-all-read"
                >
                  <CheckCheck className="h-4 w-4 mr-1" />
                  Mark All as Read
                </Button>
              )}
              <Button 
                variant="outline" 
                onClick={onClose}
                data-testid="button-close-notifications"
              >
                Close
              </Button>
            </div>
          </div>
          <CardDescription>
            System notifications and critical alerts
          </CardDescription>
        </CardHeader>

        <CardContent className="overflow-y-auto max-h-[70vh]">
          {totalNotifications === 0 ? (
            <Alert data-testid="alert-no-notifications">
              <Bell className="h-4 w-4" />
              <AlertDescription>
                No pending notifications. Everything is running smoothly!
              </AlertDescription>
            </Alert>
          ) : (
            <Tabs defaultValue="system" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="system" className="relative">
                  <Bell className="h-4 w-4 mr-2" />
                  System Notifications
                  {(summary?.unreadCount || 0) > 0 && (
                    <Badge 
                      variant="destructive" 
                      className="ml-2 h-5 w-5 p-0 text-xs"
                      data-testid="badge-system-notifications"
                    >
                      {summary?.unreadCount}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="stock" className="relative">
                  <Package className="h-4 w-4 mr-2" />
                  Critical Stock
                  {(summary?.criticalStockCount || 0) > 0 && (
                    <Badge 
                      variant="destructive" 
                      className="ml-2 h-5 w-5 p-0 text-xs"
                      data-testid="badge-stock-notifications"
                    >
                      {summary?.criticalStockCount}
                    </Badge>
                  )}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="system" className="mt-4">
                <div className="space-y-3">
                  {systemNotifications.length === 0 ? (
                    <Alert>
                      <Bell className="h-4 w-4" />
                      <AlertDescription>
                        No system notifications at this time.
                      </AlertDescription>
                    </Alert>
                  ) : (
                    systemNotifications.map((notification) => (
                      <Card 
                        key={notification.id}
                        className={`hover-elevate ${!notification.isRead ? 'border-primary' : ''} cursor-pointer`}
                        onClick={() => handleNotificationClick(notification)}
                        data-testid={`notification-${notification.id}`}
                      >
                        <CardHeader className="pb-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                {!notification.isRead && (
                                  <div className="h-2 w-2 rounded-full bg-primary" data-testid="unread-indicator" />
                                )}
                                <CardTitle className="text-base">{notification.title}</CardTitle>
                              </div>
                              <CardDescription className="mt-1">
                                {notification.message}
                              </CardDescription>
                            </div>
                            <Badge variant={notification.isRead ? "secondary" : "default"}>
                              {notification.type.replace('_', ' ')}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent className="pt-0">
                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {format(new Date(notification.createdAt), "PPp", { locale: es })}
                            </div>
                            {notification.patientId && (
                              <span>Patient: {notification.patientId}</span>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </TabsContent>

              <TabsContent value="stock" className="mt-4">
                <div className="space-y-3">
                  {criticalStockNotifications.length === 0 ? (
                    <Alert>
                      <Package className="h-4 w-4" />
                      <AlertDescription>
                        No critical stock alerts at this time.
                      </AlertDescription>
                    </Alert>
                  ) : (
                    criticalStockNotifications.map((notification) => (
                      <Alert 
                        key={notification.id} 
                        variant="destructive"
                        data-testid={`stock-alert-${notification.id}`}
                      >
                        <AlertCircle className="h-4 w-4" />
                        <AlertDescription>
                          <strong>{notification.medicationName}</strong> at {notification.location}
                          <br />
                          <span className="text-xs">
                            Current stock: {notification.currentStock} (Min: {notification.minStockLevel})
                          </span>
                        </AlertDescription>
                      </Alert>
                    ))
                  )}
                </div>
              </TabsContent>
            </Tabs>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// Notification summary badge component for header/navigation
export function NotificationBadge() {
  const { data: summary } = useQuery<NotificationSummary>({
    queryKey: ["/api/notifications/summary"],
    queryFn: getNotificationSummary,
    refetchInterval: 30000,
  });

  const totalNotifications = (summary?.unreadCount || 0) + (summary?.criticalStockCount || 0);

  if (totalNotifications === 0) return null;

  return (
    <Badge 
      variant="destructive" 
      className="absolute -top-1 -right-1 h-5 w-5 p-0 text-xs flex items-center justify-center"
      data-testid="badge-notification-count"
    >
      {totalNotifications > 99 ? '99+' : totalNotifications}
    </Badge>
  );
}
