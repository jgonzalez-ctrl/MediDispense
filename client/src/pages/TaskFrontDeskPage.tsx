import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Calendar, Filter, CheckCircle, AlertTriangle } from "lucide-react";
import { format, startOfWeek, endOfWeek, parseISO, isAfter, startOfDay } from "date-fns";
import { useT } from "@/i18n/I18nContext";
import { queryClient, apiRequest } from "@/lib/queryClient";

interface FrontDeskTask {
  appointmentDate: string | Date;
  patientId: string;
  firstName: string;
  lastName: string;
  appointmentType: string | null;
  provider: string | null;
  insurance: string | null;
  sigEffectiveDate: string | null;
  sigExpirationDate: string | null;
  copay: number | null;
  deductible: number | null;
  coinsurance: number | null;
  allowance: number | null;
  balance: number | null;
  initials: string | null;
  notes: string | null;
  status: string | null;
  claimNumber: string | null;
  statusClaim: string | null;
  amount: number | null;
  transactionType: string | null;
  typeDuplicated: string | null;
  amountDuplicated: number | null;
  insuranceVerified: boolean;
  orderId: string;
}

function formatDateLocal(dateInput: string | Date | null | undefined): string {
  if (!dateInput) return "N/A";

  try {
    if (dateInput instanceof Date) {
      if (isNaN(dateInput.getTime())) return "N/A";
      return format(dateInput, "MM/dd/yyyy");
    }

    const datePart = dateInput.split('T')[0].split(' ')[0];
    const [year, month, day] = datePart.split('-').map(Number);
    const localDate = new Date(year, month - 1, day);
    
    if (isNaN(localDate.getTime())) return "N/A";
    return format(localDate, "MM/dd/yyyy");
  } catch {
    return "N/A";
  }
}

export default function TaskFrontDeskPage() {
  const t = useT();
  const { toast } = useToast();
  const [selectedDate, setSelectedDate] = useState<string>("all");
  const [selectedProvider, setSelectedProvider] = useState<string>("all");

  const today = new Date();
  const weekStart = startOfWeek(today, { weekStartsOn: 0 });
  const weekEnd = endOfWeek(today, { weekStartsOn: 0 });

  const { data: tasks = [], isLoading } = useQuery<FrontDeskTask[]>({
    queryKey: ["/api/front-desk/tasks"],
  });

  let filteredTasks = tasks;

  if (selectedDate !== "all") {
    filteredTasks = filteredTasks.filter(task => {
      const taskDate = formatDateLocal(task.appointmentDate);
      return taskDate === selectedDate;
    });
  }

  if (selectedProvider !== "all") {
    filteredTasks = filteredTasks.filter(task => {
      const provider = task.provider || t("frontDesk.unknown");
      return provider === selectedProvider;
    });
  }

  const uniqueDates = Array.from(new Set(tasks.map(task => formatDateLocal(task.appointmentDate)))).sort();
  const uniqueProviders = Array.from(new Set(tasks.map(task => task.provider || t("frontDesk.unknown")))).sort();

  const completeTaskMutation = useMutation({
    mutationFn: async (task: FrontDeskTask) => {
      const normalizedDate = typeof task.appointmentDate === 'string' 
        ? task.appointmentDate.split('T')[0] 
        : new Date(task.appointmentDate).toISOString().split('T')[0];

      return await apiRequest("PATCH", `/api/front-desk/complete-task/${task.orderId}`, {
        provider: task.provider,
        taskData: {
          patientId: task.patientId,
          firstName: task.firstName,
          lastName: task.lastName,
          appointmentDate: normalizedDate,
          insurance: task.insurance,
          appointmentType: task.appointmentType,
          provider: task.provider,
        },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/front-desk/tasks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/front-desk/completed-tasks"] });
      toast({
        title: t("frontDesk.taskCompleted") || "Task Completed",
        description: t("frontDesk.taskMarkedAsCompleted") || "Task has been marked as completed successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: t("frontDesk.error") || "Error",
        description: error.message || "Failed to mark task as completed",
        variant: "destructive",
      });
    },
  });

  const handleCompleteTask = (task: FrontDeskTask) => {
    completeTaskMutation.mutate(task);
  };

  const isSignatureExpired = (task: FrontDeskTask): boolean => {
    if (task.insurance !== "BLISS CARES PROGRAM" || !task.sigExpirationDate) {
      return false;
    }
    
    try {
      const expirationDate = startOfDay(parseISO(task.sigExpirationDate.split('T')[0]));
      const today = startOfDay(new Date());
      const oneMonthFromNow = startOfDay(new Date(today));
      oneMonthFromNow.setMonth(oneMonthFromNow.getMonth() + 1);
      
      return !isAfter(expirationDate, oneMonthFromNow);
    } catch (error) {
      return false;
    }
  };

  const getPaymentType = (task: FrontDeskTask): string => {
    if (task.copay && task.copay > 0) return t("frontDesk.copay");
    if (task.deductible && task.deductible > 0) return t("frontDesk.deductible");
    if (task.coinsurance && task.coinsurance > 0) return t("frontDesk.coinsurance");
    return "-";
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">{t("frontDesk.loading")}</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Calendar className="h-8 w-8" />
            {t("frontDesk.title")}
          </h1>
          <p className="text-muted-foreground mt-1">
            {t("frontDesk.weekOf")} {format(weekStart, "MMM dd")} - {format(weekEnd, "MMM dd, yyyy")}
          </p>
        </div>
        <Badge variant="outline" className="text-base py-2 px-3">
          {filteredTasks.length} {t("frontDesk.tasks")}
        </Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Filter className="h-4 w-4" />
            {t("frontDesk.filters")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="date-filter">{t("frontDesk.filterByDate")}</Label>
              <Select value={selectedDate} onValueChange={setSelectedDate}>
                <SelectTrigger id="date-filter" data-testid="select-date-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("frontDesk.allDates")}</SelectItem>
                  {uniqueDates.map(date => (
                    <SelectItem key={date} value={date}>{date}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="provider-filter">{t("frontDesk.filterByProvider")}</Label>
              <Select value={selectedProvider} onValueChange={setSelectedProvider}>
                <SelectTrigger id="provider-filter" data-testid="select-provider-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("frontDesk.allProviders")}</SelectItem>
                  {uniqueProviders.map(provider => (
                    <SelectItem key={provider} value={provider}>{provider}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {filteredTasks.length === 0 ? (
        <Card>
          <CardContent className="pt-6 text-center text-muted-foreground">
            {t("frontDesk.noTasksThisWeek")}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <ScrollArea className="h-[calc(100vh-450px)]">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("frontDesk.date")}</TableHead>
                  <TableHead>{t("frontDesk.patientId")}</TableHead>
                  <TableHead>{t("frontDesk.insurance")}</TableHead>
                  <TableHead>{t("frontDesk.paymentType")}</TableHead>
                  <TableHead>{t("frontDesk.signExpiration")}</TableHead>
                  <TableHead>{t("frontDesk.balance")}</TableHead>
                  <TableHead>{t("frontDesk.noShow")}</TableHead>
                  <TableHead className="text-right">{t("frontDesk.completeTask")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTasks.map((task) => {
                  const needsSignatureRenewal = isSignatureExpired(task);
                  
                  return (
                    <TableRow key={`${task.patientId}-${task.appointmentDate}`}>
                      <TableCell className="font-medium">
                        {formatDateLocal(task.appointmentDate)}
                      </TableCell>
                      
                      <TableCell>
                        <div>
                          <div className="font-medium">{task.patientId}</div>
                          <div className="text-xs text-muted-foreground">
                            {task.firstName} {task.lastName}
                          </div>
                        </div>
                      </TableCell>
                      
                      <TableCell>
                        <div>
                          <div className="font-medium">{task.insurance || "-"}</div>
                          {task.insurance === "BLISS CARES PROGRAM" && task.insuranceVerified && (
                            <Badge variant="outline" className="mt-1 text-xs">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              {t("frontDesk.insuranceVerifiedLabel")}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      
                      <TableCell>{getPaymentType(task)}</TableCell>
                      
                      <TableCell>
                        {task.insurance === "BLISS CARES PROGRAM" && task.sigExpirationDate ? (
                          <div>
                            <div className={needsSignatureRenewal ? "text-destructive font-medium" : ""}>
                              {formatDateLocal(task.sigExpirationDate)}
                            </div>
                            {needsSignatureRenewal && (
                              <Badge variant="destructive" className="mt-1 text-xs">
                                <AlertTriangle className="h-3 w-3 mr-1" />
                                {t("frontDesk.signatureExpiredNote")}
                              </Badge>
                            )}
                          </div>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      
                      <TableCell>
                        {task.balance != null ? (
                          <span className={task.balance > 0 ? "font-medium text-destructive" : ""}>
                            ${task.balance.toFixed(2)}
                          </span>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      
                      <TableCell>
                        <Badge variant="outline" className="text-xs">
                          {task.status === "no_show" ? "Yes" : "No"}
                        </Badge>
                      </TableCell>
                      
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          onClick={() => handleCompleteTask(task)}
                          disabled={completeTaskMutation.isPending}
                          data-testid={`button-complete-task-${task.patientId}`}
                        >
                          {completeTaskMutation.isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <CheckCircle className="h-4 w-4 mr-1" />
                          )}
                          {t("frontDesk.completeTask")}
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </ScrollArea>
        </Card>
      )}
    </div>
  );
}
