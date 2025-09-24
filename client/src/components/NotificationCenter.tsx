import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { 
  getLowStockNotifications, 
  getUnassignedMedicationNotifications,
  getNotificationSummary,
  type LowStockNotification,
  type UnassignedMedicationNotification,
  type NotificationSummary
} from "@/api/notifications";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bell, Package, ClipboardList, AlertTriangle, Clock, ExternalLink } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
}

export function NotificationCenter({ isOpen, onClose }: NotificationCenterProps) {
  if (!isOpen) return null;

  // Fetch notification data
  const { data: summary } = useQuery<NotificationSummary>({
    queryKey: ["/api/notifications/summary"],
    queryFn: getNotificationSummary,
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const { data: lowStockNotifications = [] } = useQuery<LowStockNotification[]>({
    queryKey: ["/api/notifications/low-stock"],
    queryFn: getLowStockNotifications,
    refetchInterval: 30000,
  });

  const { data: unassignedNotifications = [] } = useQuery<UnassignedMedicationNotification[]>({
    queryKey: ["/api/notifications/unassigned-medications"],
    queryFn: getUnassignedMedicationNotifications,
    refetchInterval: 30000,
  });

  const totalNotifications = (summary?.lowStockCount || 0) + 
                            (summary?.criticalStockCount || 0) + 
                            (summary?.unassignedOrdersCount || 0);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <Card className="w-full max-w-4xl max-h-[90vh] mx-4">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              <CardTitle>Centro de Notificaciones</CardTitle>
              {totalNotifications > 0 && (
                <Badge variant="destructive" data-testid="badge-total-notifications">
                  {totalNotifications}
                </Badge>
              )}
            </div>
            <Button 
              variant="outline" 
              onClick={onClose}
              data-testid="button-close-notifications"
            >
              Cerrar
            </Button>
          </div>
          <CardDescription>
            Alertas automáticas de stock bajo y medicamentos sin asignar
          </CardDescription>
        </CardHeader>

        <CardContent className="overflow-y-auto max-h-[70vh]">
          {totalNotifications === 0 ? (
            <Alert data-testid="alert-no-notifications">
              <Bell className="h-4 w-4" />
              <AlertDescription>
                No hay notificaciones pendientes. ¡Todo está funcionando correctamente!
              </AlertDescription>
            </Alert>
          ) : (
            <Tabs defaultValue="stock" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="stock" className="relative">
                  <Package className="h-4 w-4 mr-2" />
                  Stock Bajo
                  {((summary?.lowStockCount || 0) + (summary?.criticalStockCount || 0)) > 0 && (
                    <Badge 
                      variant="destructive" 
                      className="ml-2 h-5 w-5 p-0 text-xs"
                      data-testid="badge-stock-notifications"
                    >
                      {(summary?.lowStockCount || 0) + (summary?.criticalStockCount || 0)}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="unassigned" className="relative">
                  <ClipboardList className="h-4 w-4 mr-2" />
                  Sin Medicamento
                  {(summary?.unassignedOrdersCount || 0) > 0 && (
                    <Badge 
                      variant="destructive" 
                      className="ml-2 h-5 w-5 p-0 text-xs"
                      data-testid="badge-unassigned-notifications"
                    >
                      {summary?.unassignedOrdersCount || 0}
                    </Badge>
                  )}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="stock" className="mt-4">
                <div className="space-y-3">
                  {lowStockNotifications.length === 0 ? (
                    <Alert>
                      <Package className="h-4 w-4" />
                      <AlertDescription>
                        No hay alertas de stock bajo actualmente.
                      </AlertDescription>
                    </Alert>
                  ) : (
                    lowStockNotifications.map((notification) => (
                      <Card 
                        key={notification.id} 
                        className={`${notification.severity === 'critical' ? 'border-red-200 bg-red-50 dark:bg-red-950/10' : 'border-yellow-200 bg-yellow-50 dark:bg-yellow-950/10'}`}
                        data-testid={`card-stock-${notification.id}`}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <AlertTriangle 
                                className={`h-5 w-5 ${notification.severity === 'critical' ? 'text-red-500' : 'text-yellow-500'}`} 
                              />
                              <div>
                                <p className="font-medium" data-testid={`text-medication-${notification.id}`}>
                                  {notification.medicationName}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  Ubicación: {notification.location}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <Badge 
                                variant={notification.severity === 'critical' ? 'destructive' : 'secondary'}
                                data-testid={`badge-severity-${notification.id}`}
                              >
                                {notification.severity === 'critical' ? 'CRÍTICO' : 'BAJO'}
                              </Badge>
                              <p className="text-sm text-muted-foreground mt-1">
                                Stock: {notification.currentStock} / Min: {notification.minStockLevel}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </TabsContent>

              <TabsContent value="unassigned" className="mt-4">
                <div className="space-y-3">
                  {unassignedNotifications.length === 0 ? (
                    <Alert>
                      <ClipboardList className="h-4 w-4" />
                      <AlertDescription>
                        Todas las órdenes tienen medicamentos asignados.
                      </AlertDescription>
                    </Alert>
                  ) : (
                    unassignedNotifications.map((notification) => (
                      <Card 
                        key={notification.id}
                        className={`${notification.daysSinceOrder > 3 ? 'border-red-200 bg-red-50 dark:bg-red-950/10' : 'border-orange-200 bg-orange-50 dark:bg-orange-950/10'}`}
                        data-testid={`card-unassigned-${notification.id}`}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <ClipboardList className="h-5 w-5 text-orange-500" />
                              <div>
                                <p className="font-medium" data-testid={`text-patient-${notification.id}`}>
                                  Paciente: {notification.patientId}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                  {notification.vaccineName}
                                </p>
                                <div className="flex items-center gap-2 mt-1">
                                  <Clock className="h-3 w-3 text-muted-foreground" />
                                  <span className="text-xs text-muted-foreground">
                                    {format(new Date(notification.orderDate), "dd/MM/yyyy", { locale: es })}
                                    {notification.daysSinceOrder > 0 && (
                                      <span className={notification.daysSinceOrder > 3 ? 'text-red-600' : ''}>
                                        {' '}({notification.daysSinceOrder} días)
                                      </span>
                                    )}
                                  </span>
                                  {notification.isExternal && (
                                    <Badge variant="outline" className="text-xs">
                                      <ExternalLink className="h-3 w-3 mr-1" />
                                      Externa
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div>
                              <Badge 
                                variant={notification.daysSinceOrder > 3 ? 'destructive' : 'secondary'}
                                data-testid={`badge-urgency-${notification.id}`}
                              >
                                {notification.daysSinceOrder > 3 ? 'URGENTE' : 'PENDIENTE'}
                              </Badge>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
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

  const totalNotifications = (summary?.lowStockCount || 0) + 
                            (summary?.criticalStockCount || 0) + 
                            (summary?.unassignedOrdersCount || 0);

  return (
    <div className="relative">
      <Bell className="h-5 w-5" />
      {totalNotifications > 0 && (
        <Badge 
          variant="destructive" 
          className="absolute -top-2 -right-2 h-5 w-5 p-0 text-xs flex items-center justify-center"
          data-testid="badge-notification-count"
        >
          {totalNotifications > 99 ? '99+' : totalNotifications}
        </Badge>
      )}
    </div>
  );
}