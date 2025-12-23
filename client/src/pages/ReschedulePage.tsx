import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar, RefreshCw, Package, User, Clock, Check } from "lucide-react";
import { getRescheduleOrders, updateOrderAppointmentDate } from "@/api";
import { useT } from "@/i18n/I18nContext";
import { queryClient } from "@/lib/queryClient";
import { format, startOfDay, isBefore } from "date-fns";
import { useToast } from "@/hooks/use-toast";

type Order = {
  id: string;
  patientId: string;
  patientName: string;
  medicationName: string | null;
  appointmentDate: string | null;
  status: string;
  ndcCode: string | null;
  provider: string | null;
};

export default function ReschedulePage() {
  const t = useT();
  const { toast } = useToast();
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [newDate, setNewDate] = useState<string>("");
  
  const { data: orders = [], isLoading, refetch, isFetching } = useQuery<Order[]>({
    queryKey: ['/api/reschedule/orders'],
    queryFn: getRescheduleOrders,
    refetchInterval: 60000,
  });

  const updateMutation = useMutation({
    mutationFn: ({ orderId, appointmentDate }: { orderId: string; appointmentDate: string }) =>
      updateOrderAppointmentDate(orderId, appointmentDate),
    onSuccess: () => {
      toast({
        title: "Cita actualizada",
        description: "La fecha de la cita ha sido actualizada correctamente.",
      });
      setEditingOrderId(null);
      setNewDate("");
      queryClient.invalidateQueries({ queryKey: ['/api/reschedule/orders'] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Error al actualizar la cita",
        variant: "destructive",
      });
    },
  });

  const today = startOfDay(new Date());
  
  const ordersWithPastAppt = orders.filter(order => {
    if (!order.appointmentDate) return false;
    const apptDate = startOfDay(new Date(order.appointmentDate));
    return isBefore(apptDate, today);
  });

  const ordersWithFutureAppt = orders.filter(order => {
    if (!order.appointmentDate) return false;
    const apptDate = startOfDay(new Date(order.appointmentDate));
    return !isBefore(apptDate, today);
  });

  const ordersWithoutAppt = orders.filter(order => !order.appointmentDate);

  const handleRefresh = () => {
    refetch();
  };

  const handleEditClick = (orderId: string, currentDate: string | null) => {
    setEditingOrderId(orderId);
    setNewDate(currentDate ? format(new Date(currentDate), 'yyyy-MM-dd') : "");
  };

  const handleSaveDate = (orderId: string) => {
    if (newDate) {
      updateMutation.mutate({ orderId, appointmentDate: newDate });
    }
  };

  const handleCancelEdit = () => {
    setEditingOrderId(null);
    setNewDate("");
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
        <span className="ml-2 text-muted-foreground">Loading orders...</span>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6" data-testid="page-reschedule">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Calendar className="h-8 w-8" />
            Reschedule - Prepared Orders
          </h1>
          <p className="text-muted-foreground">
            Órdenes con status "prepared" para reasignar citas
          </p>
        </div>
        <Button
          onClick={handleRefresh}
          variant="outline"
          disabled={isFetching}
          className="flex items-center gap-2"
          data-testid="button-refresh-reschedule"
        >
          {isFetching ? <RefreshCw className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Clock className="h-4 w-4 text-red-500" />
              Citas Vencidas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{ordersWithPastAppt.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Calendar className="h-4 w-4 text-blue-500" />
              Citas Futuras
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{ordersWithFutureAppt.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <User className="h-4 w-4 text-yellow-500" />
              Sin Cita
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{ordersWithoutAppt.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Package className="h-4 w-4 text-gray-500" />
              Total Prepared
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{orders.length}</div>
          </CardContent>
        </Card>
      </div>

      {orders.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            <Package className="h-12 w-12 mx-auto mb-4 text-green-500" />
            <p className="text-lg">No hay órdenes con status "prepared"</p>
            <p className="text-sm mt-2">Todas las órdenes han sido procesadas</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Órdenes Prepared ({orders.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b bg-muted/50">
                  <tr>
                    <th className="text-left p-3 font-medium">Patient ID</th>
                    <th className="text-left p-3 font-medium">Patient Name</th>
                    <th className="text-left p-3 font-medium">Medication</th>
                    <th className="text-left p-3 font-medium">NDC</th>
                    <th className="text-left p-3 font-medium">Appointment Date</th>
                    <th className="text-left p-3 font-medium">Status</th>
                    <th className="text-left p-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => {
                    const apptDate = order.appointmentDate ? new Date(order.appointmentDate) : null;
                    const isPast = apptDate ? isBefore(startOfDay(apptDate), today) : false;
                    const isToday = apptDate ? format(apptDate, 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd') : false;
                    const isEditing = editingOrderId === order.id;
                    
                    return (
                      <tr 
                        key={order.id}
                        className={`border-b hover:bg-muted/30 ${isPast ? 'bg-red-50 dark:bg-red-900/20' : isToday ? 'bg-yellow-50 dark:bg-yellow-900/20' : ''}`}
                        data-testid={`row-order-${order.id}`}
                      >
                        <td className="p-3 font-mono">{order.patientId}</td>
                        <td className="p-3">{order.patientName || '—'}</td>
                        <td className="p-3">{order.medicationName || '—'}</td>
                        <td className="p-3 font-mono text-xs">{order.ndcCode || '—'}</td>
                        <td className="p-3">
                          {isEditing ? (
                            <Input
                              type="date"
                              value={newDate}
                              onChange={(e) => setNewDate(e.target.value)}
                              className="w-40"
                              data-testid={`input-date-${order.id}`}
                            />
                          ) : (
                            <>
                              <span className={isPast ? 'text-red-600 font-semibold' : isToday ? 'text-yellow-700 font-semibold' : ''}>
                                {apptDate ? format(apptDate, 'MM/dd/yyyy') : '—'}
                              </span>
                              {isPast && apptDate && (
                                <Badge variant="destructive" className="ml-2 text-xs">
                                  Vencida
                                </Badge>
                              )}
                              {isToday && (
                                <Badge variant="secondary" className="ml-2 text-xs bg-yellow-500 text-white">
                                  Hoy
                                </Badge>
                              )}
                              {!apptDate && (
                                <Badge variant="outline" className="ml-2 text-xs">
                                  Sin cita
                                </Badge>
                              )}
                            </>
                          )}
                        </td>
                        <td className="p-3">
                          <Badge variant="secondary" className="text-xs">
                            {order.status}
                          </Badge>
                        </td>
                        <td className="p-3">
                          {isEditing ? (
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                onClick={() => handleSaveDate(order.id)}
                                disabled={!newDate || updateMutation.isPending}
                                data-testid={`button-save-${order.id}`}
                              >
                                {updateMutation.isPending ? (
                                  <RefreshCw className="h-3 w-3 animate-spin" />
                                ) : (
                                  <Check className="h-3 w-3" />
                                )}
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={handleCancelEdit}
                                data-testid={`button-cancel-${order.id}`}
                              >
                                Cancel
                              </Button>
                            </div>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEditClick(order.id, order.appointmentDate)}
                              data-testid={`button-edit-${order.id}`}
                            >
                              <Calendar className="h-3 w-3 mr-1" />
                              {order.appointmentDate ? 'Cambiar' : 'Asignar'}
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
