import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Calendar, Users, DollarSign, Filter, AlertTriangle, CheckCircle } from "lucide-react";
import { format, startOfWeek, endOfWeek, isWithinInterval, parseISO, isBefore, isAfter, isToday, startOfDay } from "date-fns";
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

    // Extract just the date part to avoid timezone conversion issues
    // Input: "2025-11-21T12:00:00" or "2025-11-21 12:00:00" -> "2025-11-21"
    const datePart = dateInput.split('T')[0].split(' ')[0];
    
    // Parse as local date components to avoid UTC conversion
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
  const [paymentAmounts, setPaymentAmounts] = useState<Record<string, { type: string; amount: string }>>({});
  const [selectedDate, setSelectedDate] = useState<string>("all");
  const [selectedProvider, setSelectedProvider] = useState<string>("all");

  // Get this week's dates
  const today = new Date();
  const weekStart = startOfWeek(today, { weekStartsOn: 0 });
  const weekEnd = endOfWeek(today, { weekStartsOn: 0 });

  const { data: tasks = [], isLoading } = useQuery<FrontDeskTask[]>({
    queryKey: ["/api/front-desk/tasks"],
  });

  // Backend already filters for current week - no need to filter here
  let weekTasks = tasks;

  // Apply date filter
  if (selectedDate !== "all") {
    weekTasks = weekTasks.filter(task => {
      const taskDate = formatDateLocal(task.appointmentDate);
      return taskDate === selectedDate;
    });
  }

  // Apply provider filter
  if (selectedProvider !== "all") {
    weekTasks = weekTasks.filter(task => {
      const provider = task.provider || t("frontDesk.unknown");
      return provider === selectedProvider;
    });
  }

  // Get unique dates and providers for filter dropdowns (from all tasks, not filtered)
  const uniqueDates = Array.from(new Set(tasks.map(task => formatDateLocal(task.appointmentDate)))).sort();
  const uniqueProviders = Array.from(new Set(tasks.map(task => task.provider || t("frontDesk.unknown")))).sort();

  // Group by provider and date (using filtered weekTasks)
  const groupedTasks = weekTasks.reduce(
    (acc, task) => {
      const provider = task.provider || t("frontDesk.unknown");
      const dateStr = formatDateLocal(task.appointmentDate);

      if (!acc[provider]) {
        acc[provider] = {};
      }
      if (!acc[provider][dateStr]) {
        acc[provider][dateStr] = [];
      }
      acc[provider][dateStr].push(task);
      return acc;
    },
    {} as Record<string, Record<string, FrontDeskTask[]>>
  );

  // Filter out empty provider groups and empty date groups (when filters result in no tasks)
  const filteredGroupedTasks = Object.entries(groupedTasks)
    .reduce((acc, [provider, dateGroups]) => {
      // Filter out empty date groups for this provider
      const nonEmptyDateGroups = Object.entries(dateGroups)
        .filter(([_, tasks]) => tasks.length > 0)
        .reduce((dateAcc, [date, tasks]) => {
          dateAcc[date] = tasks;
          return dateAcc;
        }, {} as Record<string, FrontDeskTask[]>);
      
      // Only include provider if it has at least one non-empty date group
      if (Object.keys(nonEmptyDateGroups).length > 0) {
        acc[provider] = nonEmptyDateGroups;
      }
      return acc;
    }, {} as Record<string, Record<string, FrontDeskTask[]>>);

  const handlePaymentTypeChange = (taskId: string, type: string) => {
    setPaymentAmounts((prev) => ({
      ...prev,
      [taskId]: { ...prev[taskId], type },
    }));
  };

  const handlePaymentAmountChange = (taskId: string, amount: string) => {
    setPaymentAmounts((prev) => ({
      ...prev,
      [taskId]: { ...prev[taskId], amount },
    }));
  };

  const processPaymentMutation = useMutation({
    mutationFn: async (data: {
      task: FrontDeskTask;
      paymentType: string;
      amount: string;
    }) => {
      // Normalize appointmentDate to YYYY-MM-DD format
      let normalizedDate: string;
      if (typeof data.task.appointmentDate === 'string') {
        // If it's already a string like "2025-11-17T12:00:00" or "2025-11-17"
        normalizedDate = data.task.appointmentDate.split('T')[0];
      } else {
        // If it's a Date object, format to YYYY-MM-DD
        const date = new Date(data.task.appointmentDate);
        normalizedDate = format(date, 'yyyy-MM-dd');
      }
      
      return await apiRequest("POST", "/api/front-desk/process-payment", {
        patientId: data.task.patientId,
        patientFirstName: data.task.firstName,
        patientLastName: data.task.lastName,
        appointmentDate: normalizedDate,
        appointmentType: data.task.appointmentType,
        provider: data.task.provider,
        insurance: data.task.insurance,
        paymentType: data.paymentType,
        amount: data.amount,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/front-desk/tasks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/billing/cash-pay"] });
      toast({
        title: t("frontDesk.paymentProcessed") || "Payment Processed",
        description: t("frontDesk.paymentSuccess") || "Payment saved successfully to billing",
      });
      // Clear the payment form
      setPaymentAmounts({});
    },
    onError: (error: Error) => {
      toast({
        title: t("frontDesk.error") || "Error",
        description: error.message || "Failed to process payment",
        variant: "destructive",
      });
    },
  });

  const updateInsuranceVerificationMutation = useMutation({
    mutationFn: async (data: { orderId: string; verified: boolean; task: FrontDeskTask }) => {
      // Normalize appointmentDate to YYYY-MM-DD format for backend validation
      const normalizedDate = typeof data.task.appointmentDate === 'string' 
        ? data.task.appointmentDate.split('T')[0] 
        : new Date(data.task.appointmentDate).toISOString().split('T')[0];

      return await apiRequest("PATCH", `/api/front-desk/verify-insurance/${data.orderId}`, {
        verified: data.verified,
        taskData: {
          patientId: data.task.patientId,
          firstName: data.task.firstName,
          lastName: data.task.lastName,
          appointmentDate: normalizedDate,
          insurance: data.task.insurance,
        },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/front-desk/tasks"] });
      toast({
        title: t("frontDesk.insuranceVerified") || "Insurance Verified",
        description: t("frontDesk.insuranceVerificationUpdated") || "Insurance verification status updated successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: t("frontDesk.error") || "Error",
        description: error.message || "Failed to update insurance verification",
        variant: "destructive",
      });
    },
  });

  const handleInsuranceVerificationChange = (task: FrontDeskTask, verified: boolean) => {
    updateInsuranceVerificationMutation.mutate({ orderId: task.orderId, verified, task });
  };

  const completeTaskMutation = useMutation({
    mutationFn: async (task: FrontDeskTask) => {
      // Normalize appointmentDate to YYYY-MM-DD format for backend validation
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

  const handleProcessPayment = (task: FrontDeskTask) => {
    const payment = paymentAmounts[task.patientId];
    if (!payment?.type || !payment?.amount) {
      toast({
        title: t("frontDesk.error") || "Error",
        description: t("frontDesk.selectPaymentTypeAndAmount") || "Please select payment type and amount",
        variant: "destructive",
      });
      return;
    }

    processPaymentMutation.mutate({
      task,
      paymentType: payment.type,
      amount: payment.amount,
    });
  };

  // Check if signature has expired, expires today, or will expire within next month
  const isSignatureExpired = (task: FrontDeskTask): boolean => {
    if (task.insurance !== "BLISS CARES PROGRAM" || !task.sigExpirationDate) {
      return false;
    }
    
    try {
      const expirationDate = startOfDay(parseISO(task.sigExpirationDate.split('T')[0]));
      const today = startOfDay(new Date());
      const oneMonthFromNow = startOfDay(new Date(today));
      oneMonthFromNow.setMonth(oneMonthFromNow.getMonth() + 1);
      
      // Returns true if expired or will expire within next month (inclusive)
      return !isAfter(expirationDate, oneMonthFromNow);
    } catch (error) {
      return false;
    }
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
      {/* Header */}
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
          {weekTasks.length} {t("frontDesk.tasks")}
        </Badge>
      </div>

      {/* Filters */}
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

      {weekTasks.length === 0 ? (
        <Card>
          <CardContent className="pt-6 text-center text-muted-foreground">
            {t("frontDesk.noTasksThisWeek")}
          </CardContent>
        </Card>
      ) : (
        /* Provider Groups with ScrollArea */
        <ScrollArea className="h-[calc(100vh-450px)]">
          <div className="space-y-6 pr-4">
            {Object.entries(filteredGroupedTasks).map(([provider, dateGroups]) => (
              <div key={provider} className="space-y-4">
                <div className="flex items-center gap-2 text-xl font-semibold border-b pb-2">
                  <Users className="h-5 w-5" />
                  {provider}
                </div>

                {/* Date Groups */}
                {Object.entries(dateGroups).map(([date, tasksForDate]) => (
                  <Card key={`${provider}-${date}`}>
                    <CardHeader>
                      <CardTitle className="text-base">{date}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {tasksForDate.map((task) => {
                        const needsSignatureRenewal = isSignatureExpired(task);

                        return (
                          <div
                            key={`${task.patientId}-${task.appointmentDate}`}
                            className="border rounded-lg p-4 space-y-3"
                          >
                            {/* BLISS CARES PROGRAM - Signature Status & Insurance Verification */}
                            {task.insurance === "BLISS CARES PROGRAM" && (
                              <div className="space-y-2">
                                {needsSignatureRenewal ? (
                                  <div className="flex items-center gap-2 p-3 bg-destructive/10 border border-destructive/30 rounded-md">
                                    <AlertTriangle className="h-5 w-5 text-destructive shrink-0" />
                                    <div className="flex-1">
                                      <p className="text-sm text-destructive font-semibold">
                                        {t("frontDesk.signatureExpired")}
                                      </p>
                                      {task.sigExpirationDate && (
                                        <p className="text-xs text-destructive/80">
                                          {t("frontDesk.expirationDate")}: {formatDateLocal(task.sigExpirationDate)}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-950 border border-green-300 dark:border-green-800 rounded-md">
                                    <div className="flex-1">
                                      <p className="text-sm text-green-800 dark:text-green-300 font-semibold">
                                        {t("frontDesk.patientSigned")}
                                      </p>
                                    </div>
                                  </div>
                                )}
                                
                                {/* Insurance Verification Checkbox */}
                                <div className="flex items-center gap-2 p-3 border rounded-md">
                                  <Checkbox
                                    id={`insurance-verified-${task.orderId}`}
                                    checked={task.insuranceVerified}
                                    disabled={updateInsuranceVerificationMutation.isPending}
                                    onCheckedChange={(checked) => 
                                      handleInsuranceVerificationChange(task, checked === true)
                                    }
                                    data-testid={`checkbox-insurance-verified-${task.patientId}`}
                                  />
                                  <Label 
                                    htmlFor={`insurance-verified-${task.orderId}`}
                                    className="text-sm font-medium cursor-pointer"
                                  >
                                    {t("frontDesk.insuranceVerifiedLabel") || "Seguro verificado"}
                                    {needsSignatureRenewal && (
                                      <span className="ml-2 text-xs text-destructive">
                                        ({t("frontDesk.signatureExpiredNote") || "Firma expirada"})
                                      </span>
                                    )}
                                  </Label>
                                </div>
                              </div>
                            )}

                            {/* Patient Info */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                              <div>
                                <span className="text-xs text-muted-foreground">{t("frontDesk.patientId")}</span>
                                <p className="font-medium">{task.patientId}</p>
                              </div>
                              <div>
                                <span className="text-xs text-muted-foreground">
                                  {t("frontDesk.patient")}
                                </span>
                                <p className="font-medium">
                                  {task.firstName} {task.lastName}
                                </p>
                              </div>
                              <div>
                                <span className="text-xs text-muted-foreground">
                                  {t("frontDesk.type")}
                                </span>
                                <p className="font-medium">{task.appointmentType || "-"}</p>
                              </div>
                              <div>
                                <span className="text-xs text-muted-foreground">
                                  {t("frontDesk.insurance")}
                                </span>
                                <p className="font-medium">{task.insurance || "-"}</p>
                              </div>
                            </div>

                            {/* Payment Info - Only show for non-BLISS CARES patients */}
                            {task.insurance !== "BLISS CARES PROGRAM" && (
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3 border-t">
                                <div>
                                  <Label className="text-xs">{t("frontDesk.paymentType")}</Label>
                                  <Select
                                    value={paymentAmounts[task.patientId]?.type || ""}
                                    onValueChange={(val) =>
                                      handlePaymentTypeChange(task.patientId, val)
                                    }
                                  >
                                    <SelectTrigger>
                                      <SelectValue placeholder={t("frontDesk.selectPaymentType")} />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="copay">{t("frontDesk.copay")}</SelectItem>
                                      <SelectItem value="deductible">{t("frontDesk.deductible")}</SelectItem>
                                      <SelectItem value="coinsurance">{t("frontDesk.coinsurance")}</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>

                                <div>
                                  <Label className="text-xs">{t("frontDesk.amount")}</Label>
                                  <Input
                                    type="number"
                                    placeholder="0.00"
                                    step="0.01"
                                    value={paymentAmounts[task.patientId]?.amount || ""}
                                    onChange={(e) =>
                                      handlePaymentAmountChange(task.patientId, e.target.value)
                                    }
                                  />
                                </div>

                                <div className="flex items-end">
                                  <Button
                                    className="w-full"
                                    size="sm"
                                    disabled={
                                      !paymentAmounts[task.patientId]?.type ||
                                      !paymentAmounts[task.patientId]?.amount ||
                                      processPaymentMutation.isPending
                                    }
                                    onClick={() => handleProcessPayment(task)}
                                    data-testid={`button-process-payment-${task.patientId}`}
                                  >
                                    {processPaymentMutation.isPending && (
                                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                    )}
                                    {!processPaymentMutation.isPending && (
                                      <DollarSign className="h-4 w-4 mr-2" />
                                    )}
                                    {t("frontDesk.process")}
                                  </Button>
                                </div>
                              </div>
                            )}

                            {/* Notes */}
                            {task.notes && (
                              <div className="text-xs text-muted-foreground bg-muted/50 p-2 rounded">
                                📝 {task.notes}
                              </div>
                            )}

                            {/* Mark as Completed Button */}
                            <div className="pt-3 border-t">
                              <Button
                                variant="outline"
                                size="sm"
                                className="w-full"
                                disabled={completeTaskMutation.isPending}
                                onClick={() => handleCompleteTask(task)}
                                data-testid={`button-complete-task-${task.patientId}`}
                              >
                                {completeTaskMutation.isPending && (
                                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                )}
                                {!completeTaskMutation.isPending && (
                                  <CheckCircle className="h-4 w-4 mr-2" />
                                )}
                                {t("frontDesk.markAsCompleted")}
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ))}
          </div>
        </ScrollArea>
      )}
    </div>
  );
}
