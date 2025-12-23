import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, RefreshCw, AlertTriangle, User, Clock } from "lucide-react";
import { getRescheduleAppointments } from "@/api";
import { useT } from "@/i18n/I18nContext";
import { queryClient } from "@/lib/queryClient";
import { format, startOfDay, isAfter, isBefore } from "date-fns";

type Appointment = {
  patientId: string;
  appointmentDate: string;
  appointmentType: string | null;
  provider: string | null;
  checkInDateTime: string | null;
  appointmentStatus: string | null;
};

export default function ReschedulePage() {
  const t = useT();
  
  const { data: appointments = [], isLoading, refetch, isFetching } = useQuery<Appointment[]>({
    queryKey: ['/api/reschedule/appointments'],
    queryFn: getRescheduleAppointments,
    refetchInterval: 60000,
  });

  const today = startOfDay(new Date());
  
  const sortedAppointments = [...appointments].sort((a, b) => {
    const dateA = new Date(a.appointmentDate);
    const dateB = new Date(b.appointmentDate);
    return dateA.getTime() - dateB.getTime();
  });

  const pastAppointments = sortedAppointments.filter(appt => {
    const apptDate = startOfDay(new Date(appt.appointmentDate));
    return isBefore(apptDate, today);
  });

  const upcomingAppointments = sortedAppointments.filter(appt => {
    const apptDate = startOfDay(new Date(appt.appointmentDate));
    return !isBefore(apptDate, today);
  });

  const handleRefresh = () => {
    refetch();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
        <span className="ml-2 text-muted-foreground">Loading appointments...</span>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6" data-testid="page-reschedule">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Calendar className="h-8 w-8" />
            Reschedule
          </h1>
          <p className="text-muted-foreground">
            Patients with appointments but no orders - need to be rescheduled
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-red-500" />
              Overdue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{pastAppointments.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Clock className="h-4 w-4 text-blue-500" />
              Upcoming
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{upcomingAppointments.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <User className="h-4 w-4 text-gray-500" />
              Total
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{appointments.length}</div>
          </CardContent>
        </Card>
      </div>

      {appointments.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            <Calendar className="h-12 w-12 mx-auto mb-4 text-green-500" />
            <p className="text-lg">All patients with appointments have corresponding orders</p>
            <p className="text-sm mt-2">No rescheduling needed at this time</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Appointments Without Orders ({appointments.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b bg-muted/50">
                  <tr>
                    <th className="text-left p-3 font-medium">Appointment Date</th>
                    <th className="text-left p-3 font-medium">Patient ID</th>
                    <th className="text-left p-3 font-medium">Appointment Type</th>
                    <th className="text-left p-3 font-medium">Provider</th>
                    <th className="text-left p-3 font-medium">Appt Status</th>
                    <th className="text-left p-3 font-medium">Action Needed</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedAppointments.map((appt, idx) => {
                    const apptDate = new Date(appt.appointmentDate);
                    const isPast = isBefore(startOfDay(apptDate), today);
                    const isToday = format(apptDate, 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd');
                    
                    return (
                      <tr 
                        key={`${appt.patientId}-${appt.appointmentDate}-${idx}`}
                        className={`border-b hover:bg-muted/30 ${isPast ? 'bg-red-50 dark:bg-red-900/20' : isToday ? 'bg-yellow-50 dark:bg-yellow-900/20' : ''}`}
                      >
                        <td className="p-3">
                          <span className={isPast ? 'text-red-600 font-semibold' : isToday ? 'text-yellow-700 font-semibold' : ''}>
                            {format(apptDate, 'MM/dd/yyyy')}
                          </span>
                          {isPast && (
                            <Badge variant="destructive" className="ml-2 text-xs">
                              Overdue
                            </Badge>
                          )}
                          {isToday && !isPast && (
                            <Badge variant="secondary" className="ml-2 text-xs bg-yellow-500 text-white">
                              Today
                            </Badge>
                          )}
                        </td>
                        <td className="p-3 font-mono">{appt.patientId}</td>
                        <td className="p-3">{appt.appointmentType || '—'}</td>
                        <td className="p-3">{appt.provider || '—'}</td>
                        <td className="p-3">
                          <Badge 
                            variant="outline"
                            className="text-xs"
                          >
                            {appt.appointmentStatus || '—'}
                          </Badge>
                        </td>
                        <td className="p-3">
                          <Badge 
                            variant={isPast ? 'destructive' : 'secondary'}
                            className="text-xs"
                          >
                            {isPast ? 'Needs Reschedule' : 'No Order'}
                          </Badge>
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
