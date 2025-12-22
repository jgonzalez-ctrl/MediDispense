import { useState, memo, useCallback } from "react";
import { flushSync } from "react-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { Loader2, Calendar, Filter, CheckCircle, AlertTriangle, DollarSign, Download, RefreshCw } from "lucide-react";
import { format, startOfWeek, endOfWeek, parseISO, isAfter, startOfDay } from "date-fns";
import { useT } from "@/i18n/I18nContext";
import { queryClient, apiRequest } from "@/lib/queryClient";

interface FrontDeskTask {
  id: string;
  appointmentDate: string | Date;
  appointmentCheckInDateTime: string | null;
  patientId: string;
  firstName: string;
  lastName: string;
  appointmentType: string | null;
  provider: string | null;
  insurance: string | null;
  sigEffectiveDate: string | null;
  sigExpirationDate: string | Date | null;
  copay: string | null;
  deductible: string | null;
  coinsurance: string | null;
  allowance: string | null;
  balance: string | null;
  initials: string | null;
  notes: string | null;
  status: string | null;
  claimNumber: string | null;
  statusClaim: string | null;
  amount: string | null;
  transactionType: string | null;
  typeDuplicated: string | null;
  amountDuplicated: string | null;
  taskCompleted: boolean;
  taskCompletedBy: string | null;
  taskCompletedAt: string | Date | null;
  taskCompletedNotes: string | null;
  insuranceVerified: boolean;
  insuranceVerifiedBy: string | null;
  insuranceVerifiedAt: string | Date | null;
  snowflakeSyncedAt: string | Date | null;
  createdAt: string | Date;
  updatedAt: string | Date;
}

interface CompletedTask {
  id: string;
  patientId: string;
  firstName: string;
  lastName: string;
  appointmentDate: string | Date;
  appointmentType: string | null;
  provider: string | null;
  insurance: string | null;
  copay: string | null;
  deductible: string | null;
  coinsurance: string | null;
  balance: string | null;
  sigExpirationDate: string | Date | null;
  taskCompletedAt: string | Date;
  taskCompletedBy: string;
  taskCompletedNotes: string | null;
  taskProvider: string | null;
  completedByFullName: string;
}

interface RescheduledOrder {
  id: string;
  patientId: string;
  firstName: string | null;
  lastName: string | null;
  vaccineName: string | null;
  ndc: string | null;
  status: string;
  appointmentDate: string | Date;
  orderDate: string | Date;
  provider: string | null;
  insurancePrimary: string | null;
  comments: string | null;
}

// Separate component for Complete Task Dialog to prevent re-renders of the main list
interface CompleteTaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  task: FrontDeskTask | null;
  onComplete: (taskId: string, notes: string) => void;
  isPending: boolean;
  t: (key: string) => string;
}

const CompleteTaskDialog = memo(function CompleteTaskDialog({
  open,
  onOpenChange,
  task,
  onComplete,
  isPending,
  t,
}: CompleteTaskDialogProps) {
  const [notes, setNotes] = useState("");

  const handleClose = useCallback(() => {
    onOpenChange(false);
    setNotes("");
  }, [onOpenChange]);

  const handleConfirm = useCallback(() => {
    if (task && notes.trim()) {
      onComplete(task.id, notes);
      setNotes("");
    }
  }, [task, notes, onComplete]);

  // Reset notes when dialog opens with a new task
  const handleOpenChange = useCallback((newOpen: boolean) => {
    if (!newOpen) {
      setNotes("");
    }
    onOpenChange(newOpen);
  }, [onOpenChange]);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent data-testid="dialog-complete-task">
        <DialogHeader>
          <DialogTitle>{t("frontDesk.completeTask")}</DialogTitle>
          <DialogDescription>
            {t("frontDesk.completeTaskDescription") || "Please add a note before completing this task. Notes are required."}
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          {task && (
            <div className="p-4 border rounded-lg bg-muted/50">
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="font-medium">{t("frontDesk.patientId")}:</span> {task.patientId}
                </div>
                <div>
                  <span className="font-medium">{t("frontDesk.date")}:</span> {formatDateLocal(task.appointmentDate)}
                </div>
                <div className="col-span-2">
                  <span className="font-medium">{t("frontDesk.patientName")}:</span> {task.firstName} {task.lastName}
                </div>
              </div>
            </div>
          )}
          
          <div className="space-y-2">
            <Label htmlFor="completion-notes" className="text-base">
              {t("completedTasks.notes")} <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="completion-notes"
              placeholder={t("frontDesk.enterNotes") || "Enter notes about this task completion..."}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
              data-testid="textarea-completion-notes"
              autoFocus
            />
            {!notes.trim() && (
              <p className="text-sm text-muted-foreground">
                {t("frontDesk.notesRequired") || "Notes are required to complete this task"}
              </p>
            )}
          </div>
        </div>
        
        <DialogFooter>
          <Button
            variant="outline"
            onClick={handleClose}
            data-testid="button-cancel-complete"
          >
            {t("common.cancel") || "Cancel"}
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={!notes.trim() || isPending}
            data-testid="button-confirm-complete"
          >
            {isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            {t("frontDesk.completeTask")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
});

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

function isNoShow(task: FrontDeskTask): boolean {
  // Solo mostrar "Yes" si:
  // 1. El campo appointmentCheckInDateTime está vacío (no hizo check-in)
  // 2. La fecha de la cita es anterior a hoy (ayer o antes)
  
  if (!task.appointmentDate) return false;
  
  try {
    // Obtener la fecha de la cita (sin hora)
    let appointmentDate: Date;
    
    if (task.appointmentDate instanceof Date) {
      appointmentDate = task.appointmentDate;
    } else {
      const datePart = task.appointmentDate.split('T')[0].split(' ')[0];
      const [year, month, day] = datePart.split('-').map(Number);
      appointmentDate = new Date(year, month - 1, day);
    }
    
    // Obtener la fecha actual (sin hora)
    const today = startOfDay(new Date());
    const appointmentDateOnly = startOfDay(appointmentDate);
    
    // Solo es "No Show" si:
    // - No tiene check-in datetime
    // - La cita es de un día anterior (no hoy ni futuro)
    const isPastAppointment = appointmentDateOnly < today;
    const hasNoCheckIn = !task.appointmentCheckInDateTime;
    
    return isPastAppointment && hasNoCheckIn;
  } catch {
    return false;
  }
}

export default function TaskFrontDeskPage() {
  const t = useT();
  const { toast } = useToast();
  const [selectedDate, setSelectedDate] = useState<string>("all");
  const [selectedProvider, setSelectedProvider] = useState<string>("all");
  const [paymentUpdates, setPaymentUpdates] = useState<Record<string, { type: string; amount: string }>>({});
  const [completeDialogOpen, setCompleteDialogOpen] = useState(false);
  const [selectedTaskToComplete, setSelectedTaskToComplete] = useState<FrontDeskTask | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 50; // Limit rows for performance

  const today = new Date();
  const weekStart = startOfWeek(today, { weekStartsOn: 0 });
  const weekEnd = endOfWeek(today, { weekStartsOn: 0 });

  const { data: tasks = [], isLoading } = useQuery<FrontDeskTask[]>({
    queryKey: ["/api/front-desk/tasks"],
  });

  const { data: completedTasks = [], isLoading: isLoadingCompleted } = useQuery<CompletedTask[]>({
    queryKey: ["/api/front-desk/completed-tasks"],
  });

  const { data: rescheduledOrders = [], isLoading: isLoadingRescheduled } = useQuery<RescheduledOrder[]>({
    queryKey: ["/api/front-desk/rescheduled"],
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
    mutationFn: async ({ taskId, notes }: { taskId: string; notes: string }) => {
      return await apiRequest("PATCH", `/api/front-desk/complete-task/${taskId}`, { notes });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/front-desk/tasks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/front-desk/completed-tasks"] });
      setCompleteDialogOpen(false);
      setSelectedTaskToComplete(null);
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

  // Callback for the complete task dialog
  const handleCompleteTask = useCallback((taskId: string, notes: string) => {
    completeTaskMutation.mutate({ taskId, notes });
  }, [completeTaskMutation]);

  const updatePaymentTypeMutation = useMutation({
    mutationFn: async (data: {
      taskId: string;
      patientId: string;
      appointmentDate: string;
      paymentType: string;
      amount: string;
      taskKey: string;
      patientFirstName?: string;
      patientLastName?: string;
      insurance?: string | null;
      appointmentType?: string | null;
      provider?: string | null;
    }) => {
      return await apiRequest("POST", "/api/front-desk/process-payment", {
        patientId: data.patientId,
        appointmentDate: data.appointmentDate,
        paymentType: data.paymentType,
        amount: data.amount,
        patientFirstName: data.patientFirstName,
        patientLastName: data.patientLastName,
        insurance: data.insurance,
        appointmentType: data.appointmentType,
        provider: data.provider,
      });
    },
    onSuccess: (response: any, variables) => {
      // Invalidate both billing and front desk tasks to refresh data
      queryClient.invalidateQueries({ queryKey: ["/api/billing/cash-pay"] });
      queryClient.invalidateQueries({ queryKey: ["/api/front-desk/tasks"] });
      
      // Show different message based on whether record was created or updated
      const message = response?.message || "Payment type updated successfully";
      
      toast({
        title: message.includes("created") ? "Payment Created" : "Payment Updated",
        description: message,
      });
      
      // Clear only the edited task's payment update state, keeping others intact
      setPaymentUpdates((prev) => {
        const updated = { ...prev };
        delete updated[variables.taskKey];
        return updated;
      });
    },
    onError: (error: any) => {
      // Extract server error message if available
      const errorMessage = error?.response?.data?.error || error?.message || "Failed to update payment type";
      
      // Invalidate queries on error to refresh state
      queryClient.invalidateQueries({ queryKey: ["/api/billing/cash-pay"] });
      queryClient.invalidateQueries({ queryKey: ["/api/front-desk/tasks"] });
      
      toast({
        title: t("frontDesk.error") || "Error",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  // Open dialog immediately using flushSync to force synchronous render
  const openCompleteTaskDialog = useCallback((task: FrontDeskTask) => {
    // Force synchronous update - dialog opens immediately
    flushSync(() => {
      setSelectedTaskToComplete(task);
      setCompleteDialogOpen(true);
    });
  }, []);
  
  const handlePaymentTypeChange = (taskKey: string, type: string) => {
    setPaymentUpdates((prev) => ({
      ...prev,
      [taskKey]: { ...prev[taskKey], type },
    }));
  };

  const handlePaymentAmountChange = (taskKey: string, amount: string) => {
    setPaymentUpdates((prev) => ({
      ...prev,
      [taskKey]: { ...prev[taskKey], amount },
    }));
  };

  const handleUpdatePaymentType = (task: FrontDeskTask) => {
    const taskKey = `${task.patientId}-${task.appointmentDate}`;
    const payment = paymentUpdates[taskKey];
    const currentPaymentType = getCurrentPaymentType(task);
    const currentPaymentAmount = getCurrentPaymentAmount(task);
    
    // Use current values if nothing has been changed
    const typeToUse = payment?.type || currentPaymentType;
    const amountToUse = payment?.amount || (currentPaymentAmount >= 0 ? currentPaymentAmount.toString() : "");
    
    if (!typeToUse || amountToUse === "") {
      toast({
        title: t("frontDesk.error") || "Error",
        description: "Please select payment type and enter amount",
        variant: "destructive",
      });
      return;
    }

    // Normalize values for comparison to prevent redundant submissions
    const normalizeAmount = (val: string | number): string => {
      const num = typeof val === 'string' ? parseFloat(val) : val;
      return isNaN(num) ? "0.00" : num.toFixed(2);
    };
    
    const normalizedCurrentAmount = normalizeAmount(currentPaymentAmount);
    const normalizedNewAmount = normalizeAmount(amountToUse);
    
    if (typeToUse === currentPaymentType && normalizedNewAmount === normalizedCurrentAmount) {
      toast({
        title: "No Changes",
        description: "Payment type and amount are already set to these values",
      });
      return;
    }

    const normalizedDate = typeof task.appointmentDate === 'string' 
      ? task.appointmentDate.split('T')[0] 
      : new Date(task.appointmentDate).toISOString().split('T')[0];

    updatePaymentTypeMutation.mutate({
      taskId: task.id,
      patientId: task.patientId,
      appointmentDate: normalizedDate,
      paymentType: typeToUse,
      amount: amountToUse,
      taskKey: taskKey,
      patientFirstName: task.firstName,
      patientLastName: task.lastName,
      insurance: task.insurance,
      appointmentType: task.appointmentType,
      provider: task.provider,
    });
  };

  const needsSignature = (task: FrontDeskTask): boolean => {
    // Patient needs signature if:
    // 1. No expiration date exists, OR
    // 2. Expiration date has passed
    if (!task.sigExpirationDate) {
      return true;
    }
    
    try {
      let expirationDate: Date;
      
      // Handle both string and Date types
      if (task.sigExpirationDate instanceof Date) {
        expirationDate = startOfDay(task.sigExpirationDate);
      } else if (typeof task.sigExpirationDate === 'string') {
        // Handle both 'T' and space-delimited timestamps (e.g., "2025-12-01T00:00:00" and "2025-12-01 00:00:00")
        const datePart = task.sigExpirationDate.split('T')[0].split(' ')[0];
        expirationDate = startOfDay(parseISO(datePart));
      } else {
        return true; // Unknown type, assume signature needed
      }
      
      const today = startOfDay(new Date());
      
      // Check if expiration date is in the past (has passed)
      // Returns true if expiration is before or equal to today
      return !isAfter(expirationDate, today);
    } catch (error) {
      return true; // If date parsing fails, assume signature is needed
    }
  };

  const isSignatureExpired = (task: FrontDeskTask): boolean => {
    if (task.insurance !== "BLISS CARES PROGRAM" || !task.sigExpirationDate) {
      return false;
    }
    
    try {
      let expirationDate: Date;
      
      // Handle both string and Date types
      if (task.sigExpirationDate instanceof Date) {
        expirationDate = startOfDay(task.sigExpirationDate);
      } else if (typeof task.sigExpirationDate === 'string') {
        const datePart = task.sigExpirationDate.split('T')[0].split(' ')[0];
        expirationDate = startOfDay(parseISO(datePart));
      } else {
        return false;
      }
      
      const today = startOfDay(new Date());
      const oneMonthFromNow = startOfDay(new Date(today));
      oneMonthFromNow.setMonth(oneMonthFromNow.getMonth() + 1);
      
      return !isAfter(expirationDate, oneMonthFromNow);
    } catch (error) {
      return false;
    }
  };

  const getCurrentPaymentType = (task: FrontDeskTask): string => {
    const copay = parseFloat(task.copay || "0");
    const deductible = parseFloat(task.deductible || "0");
    const coinsurance = parseFloat(task.coinsurance || "0");
    
    if (copay > 0) return "copay";
    if (deductible > 0) return "deductible";
    if (coinsurance > 0) return "coinsurance";
    return "";
  };

  const getCurrentPaymentAmount = (task: FrontDeskTask): number => {
    const copay = parseFloat(task.copay || "0");
    const deductible = parseFloat(task.deductible || "0");
    const coinsurance = parseFloat(task.coinsurance || "0");
    
    if (copay > 0) return copay;
    if (deductible > 0) return deductible;
    if (coinsurance > 0) return coinsurance;
    return 0;
  };

  const groupCompletedByProvider = (tasks: CompletedTask[]) => {
    return tasks.reduce((acc, task) => {
      const provider = task.taskProvider || t("completedTasks.noProvider");
      if (!acc[provider]) {
        acc[provider] = [];
      }
      acc[provider].push(task);
      return acc;
    }, {} as Record<string, CompletedTask[]>);
  };

  // Export daily report as CSV
  const handleExportDailyReport = () => {
    if (selectedDate === "all") {
      toast({
        title: t("frontDesk.selectDateFirst") || "Select a Date",
        description: t("frontDesk.selectDateFirstDesc") || "Please select a specific date to export the report",
        variant: "destructive",
      });
      return;
    }

    const tasksToExport = filteredTasks;
    
    if (tasksToExport.length === 0) {
      toast({
        title: t("frontDesk.noDataToExport") || "No Data",
        description: t("frontDesk.noDataToExportDesc") || "No tasks found for the selected date",
        variant: "destructive",
      });
      return;
    }

    // CSV headers
    const headers = [
      "Date",
      "Patient ID",
      "First Name",
      "Last Name",
      "Insurance",
      "Appointment Type",
      "Provider",
      "Copay",
      "Deductible",
      "Coinsurance",
      "Allowance",
      "Balance",
      "Signature Expiration",
      "No Show",
      "Check-In Time",
      "Insurance Verified",
      "Notes"
    ];

    // CSV rows
    const rows = tasksToExport.map(task => [
      formatDateLocal(task.appointmentDate),
      task.patientId,
      task.firstName,
      task.lastName,
      task.insurance || "",
      task.appointmentType || "",
      task.provider || "",
      task.copay || "0",
      task.deductible || "0",
      task.coinsurance || "0",
      task.allowance || "0",
      task.balance || "0",
      formatDateLocal(task.sigExpirationDate),
      isNoShow(task) ? "Yes" : "No",
      task.appointmentCheckInDateTime || "",
      task.insuranceVerified ? "Yes" : "No",
      task.notes || ""
    ]);

    // Build CSV content
    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    ].join("\n");

    // Create and download file
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `frontdesk_report_${selectedDate.replace(/\//g, "-")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast({
      title: t("frontDesk.reportExported") || "Report Exported",
      description: `${tasksToExport.length} ${t("frontDesk.tasksExported") || "tasks exported successfully"}`,
    });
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
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            onClick={handleExportDailyReport}
            disabled={selectedDate === "all"}
            data-testid="button-export-daily-report-header"
          >
            <Download className="h-4 w-4 mr-2" />
            {t("frontDesk.exportReport") || "Export Daily Report"}
          </Button>
          <Badge variant="outline" className="text-base py-2 px-3">
            {filteredTasks.length} {t("frontDesk.tasks")}
          </Badge>
        </div>
      </div>

      <Tabs defaultValue="active" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="active" data-testid="tab-active-tasks">
            Active Tasks ({filteredTasks.length})
          </TabsTrigger>
          <TabsTrigger value="rescheduled" data-testid="tab-rescheduled">
            <RefreshCw className="h-4 w-4 mr-1" />
            Rescheduled ({rescheduledOrders.length})
          </TabsTrigger>
          <TabsTrigger value="completed" data-testid="tab-completed-tasks">
            {t("completedTasks.title")} ({completedTasks.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4">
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
              <ScrollArea className="h-[calc(100vh-500px)]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t("frontDesk.date")}</TableHead>
                      <TableHead>{t("frontDesk.patientId")}</TableHead>
                      <TableHead>{t("frontDesk.insurance")}</TableHead>
                      <TableHead>{t("frontDesk.appointmentType")}</TableHead>
                      <TableHead>{t("frontDesk.payment")}</TableHead>
                      <TableHead>{t("frontDesk.signExpiration")}</TableHead>
                      <TableHead>{t("frontDesk.balance")}</TableHead>
                      <TableHead>{t("frontDesk.noShow")}</TableHead>
                      <TableHead className="text-right">{t("frontDesk.completeTask")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTasks
                      .slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)
                      .map((task) => {
                      const needsSignatureRenewal = isSignatureExpired(task);
                      const patientNeedsSignature = needsSignature(task);
                      const taskKey = `${task.patientId}-${task.appointmentDate}`;
                      const currentPaymentType = getCurrentPaymentType(task);
                      const currentPaymentAmount = getCurrentPaymentAmount(task);
                      
                      return (
                        <TableRow key={taskKey}>
                          <TableCell className="font-medium">
                            {formatDateLocal(task.appointmentDate)}
                          </TableCell>
                          
                          <TableCell>
                            <div>
                              <div className="font-medium">{task.patientId}</div>
                              <div className="text-xs text-muted-foreground">
                                {task.firstName} {task.lastName}
                              </div>
                              {patientNeedsSignature && (
                                <Badge variant="destructive" className="mt-1 text-xs">
                                  <AlertTriangle className="h-3 w-3 mr-1" />
                                  {t("frontDesk.patientNeedSignatures")}
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          
                          <TableCell>
                            <div className="font-medium">{task.insurance || "-"}</div>
                          </TableCell>
                          
                          <TableCell>
                            <div className="text-sm">
                              {task.appointmentType || "-"}
                            </div>
                          </TableCell>
                          
                          <TableCell>
                            {task.insurance !== "BLISS CARES PROGRAM" ? (
                              <div className="space-y-2">
                                <div className="flex gap-2">
                                  <Select
                                    value={paymentUpdates[taskKey]?.type || currentPaymentType}
                                    onValueChange={(val) => handlePaymentTypeChange(taskKey, val)}
                                  >
                                    <SelectTrigger className="w-32">
                                      <SelectValue placeholder="Select" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="copay">{t("frontDesk.copay")}</SelectItem>
                                      <SelectItem value="deductible">{t("frontDesk.deductible")}</SelectItem>
                                      <SelectItem value="coinsurance">{t("frontDesk.coinsurance")}</SelectItem>
                                    </SelectContent>
                                  </Select>
                                  <Input
                                    type="number"
                                    placeholder="0.00"
                                    step="0.01"
                                    className="w-24"
                                    value={paymentUpdates[taskKey]?.amount || currentPaymentAmount || ""}
                                    onChange={(e) => handlePaymentAmountChange(taskKey, e.target.value)}
                                  />
                                </div>
                                {(paymentUpdates[taskKey]?.type || paymentUpdates[taskKey]?.amount) && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleUpdatePaymentType(task)}
                                    disabled={updatePaymentTypeMutation.isPending}
                                  >
                                    <DollarSign className="h-3 w-3 mr-1" />
                                    Update
                                  </Button>
                                )}
                              </div>
                            ) : (
                              "-"
                            )}
                          </TableCell>
                          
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
                              <span className={parseFloat(task.balance) > 0 ? "font-medium text-destructive" : ""}>
                                ${parseFloat(task.balance).toFixed(2)}
                              </span>
                            ) : (
                              "-"
                            )}
                          </TableCell>
                          
                          <TableCell>
                            {isNoShow(task) ? (
                              <Badge variant="destructive" className="text-xs">
                                Yes
                              </Badge>
                            ) : task.appointmentCheckInDateTime ? (
                              <Badge variant="outline" className="text-xs">
                                No
                              </Badge>
                            ) : (
                              <span className="text-muted-foreground text-xs">-</span>
                            )}
                          </TableCell>
                          
                          <TableCell className="text-right">
                            <Button
                              size="sm"
                              onClick={() => openCompleteTaskDialog(task)}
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
              
              {/* Pagination Controls */}
              {filteredTasks.length > ITEMS_PER_PAGE && (
                <div className="flex items-center justify-between px-4 py-3 border-t">
                  <div className="text-sm text-muted-foreground">
                    {t("frontDesk.showing")} {((currentPage - 1) * ITEMS_PER_PAGE) + 1}-{Math.min(currentPage * ITEMS_PER_PAGE, filteredTasks.length)} {t("frontDesk.of")} {filteredTasks.length}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                    >
                      {t("common.previous") || "Previous"}
                    </Button>
                    <span className="flex items-center px-3 text-sm">
                      {currentPage} / {Math.ceil(filteredTasks.length / ITEMS_PER_PAGE)}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(p => Math.min(Math.ceil(filteredTasks.length / ITEMS_PER_PAGE), p + 1))}
                      disabled={currentPage >= Math.ceil(filteredTasks.length / ITEMS_PER_PAGE)}
                    >
                      {t("common.next") || "Next"}
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          )}
        </TabsContent>

        <TabsContent value="rescheduled" className="space-y-4">
          {isLoadingRescheduled ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin" />
              <span className="ml-2">{t("frontDesk.loading")}</span>
            </div>
          ) : rescheduledOrders.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center text-muted-foreground">
                {t("frontDesk.noRescheduledOrders") || "No patients need rescheduling"}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <RefreshCw className="h-5 w-5 text-orange-600" />
                  {t("frontDesk.rescheduledTitle") || "Patients Needing Reschedule"} - {rescheduledOrders.length} {rescheduledOrders.length === 1 ? "patient" : "patients"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[calc(100vh-400px)]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t("frontDesk.appointmentDate") || "Appointment Date"}</TableHead>
                        <TableHead>{t("frontDesk.patientId")}</TableHead>
                        <TableHead>{t("frontDesk.patientName") || "Patient Name"}</TableHead>
                        <TableHead>{t("frontDesk.medication") || "Medication"}</TableHead>
                        <TableHead>{t("frontDesk.status") || "Status"}</TableHead>
                        <TableHead>{t("frontDesk.provider") || "Provider"}</TableHead>
                        <TableHead>{t("frontDesk.insurance")}</TableHead>
                        <TableHead>{t("frontDesk.comments") || "Comments"}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {rescheduledOrders.map((order) => {
                        const appointmentDate = order.appointmentDate ? new Date(order.appointmentDate) : null;
                        const today = startOfDay(new Date());
                        const isPastAppointment = appointmentDate ? startOfDay(appointmentDate) < today : false;
                        
                        return (
                          <TableRow key={order.id} className={isPastAppointment ? "bg-red-50 dark:bg-red-900/20" : ""}>
                            <TableCell className="font-medium">
                              <div className={isPastAppointment ? "text-destructive font-bold" : ""}>
                                {formatDateLocal(order.appointmentDate)}
                              </div>
                              {isPastAppointment && (
                                <Badge variant="destructive" className="mt-1 text-xs">
                                  <AlertTriangle className="h-3 w-3 mr-1" />
                                  {t("frontDesk.overdue") || "Overdue"}
                                </Badge>
                              )}
                            </TableCell>
                            
                            <TableCell>
                              <div className="font-medium">{order.patientId}</div>
                            </TableCell>
                            
                            <TableCell>
                              <div className="text-sm">
                                {order.firstName} {order.lastName}
                              </div>
                            </TableCell>
                            
                            <TableCell>
                              <div className="text-sm">
                                {order.vaccineName || "-"}
                                {order.ndc && (
                                  <div className="text-xs text-muted-foreground">
                                    NDC: {order.ndc}
                                  </div>
                                )}
                              </div>
                            </TableCell>
                            
                            <TableCell>
                              <Badge 
                                variant={order.status === 'prepared' ? 'default' : 'secondary'}
                                className="text-xs"
                              >
                                {order.status}
                              </Badge>
                            </TableCell>
                            
                            <TableCell>
                              <div className="text-sm">{order.provider || "-"}</div>
                            </TableCell>
                            
                            <TableCell>
                              <div className="text-sm">{order.insurancePrimary || "-"}</div>
                            </TableCell>
                            
                            <TableCell className="max-w-xs">
                              <div className="text-sm text-muted-foreground truncate" title={order.comments || ""}>
                                {order.comments || "-"}
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </ScrollArea>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="completed" className="space-y-4">
          {isLoadingCompleted ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin" />
              <span className="ml-2">{t("frontDesk.loading")}</span>
            </div>
          ) : completedTasks.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center text-muted-foreground">
                {t("completedTasks.noTasks")}
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {Object.entries(groupCompletedByProvider(completedTasks)).map(([provider, tasks]) => (
                <Card key={provider}>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      {provider} - {tasks.length} {tasks.length === 1 ? t("completedTasks.task") : t("completedTasks.tasks")}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ScrollArea className="h-[calc(100vh-500px)]">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>{t("frontDesk.date")}</TableHead>
                            <TableHead>{t("frontDesk.patientId")}</TableHead>
                            <TableHead>{t("frontDesk.insurance")}</TableHead>
                            <TableHead>{t("frontDesk.appointmentType")}</TableHead>
                            <TableHead>{t("frontDesk.payment")}</TableHead>
                            <TableHead>{t("frontDesk.signExpiration")}</TableHead>
                            <TableHead>{t("frontDesk.balance")}</TableHead>
                            <TableHead>{t("completedTasks.completedDate")}</TableHead>
                            <TableHead>{t("completedTasks.completedBy")}</TableHead>
                            <TableHead>{t("completedTasks.notes")}</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {tasks.map((task) => {
                            const needsSignatureRenewal = isSignatureExpired({ sigExpirationDate: task.sigExpirationDate } as FrontDeskTask);
                            const currentPaymentType = getCurrentPaymentType(task as any);
                            const currentPaymentAmount = getCurrentPaymentAmount(task as any);
                            
                            return (
                              <TableRow key={task.id}>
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
                                  <div className="font-medium">{task.insurance || "-"}</div>
                                </TableCell>
                                
                                <TableCell>
                                  <div className="text-sm">{task.appointmentType || "-"}</div>
                                </TableCell>
                                
                                <TableCell>
                                  {task.insurance !== "BLISS CARES PROGRAM" && (currentPaymentType || currentPaymentAmount > 0) ? (
                                    <div className="text-sm">
                                      <div>
                                        <span className="font-medium">{currentPaymentType}:</span> ${currentPaymentAmount.toFixed(2)}
                                      </div>
                                    </div>
                                  ) : (
                                    "-"
                                  )}
                                </TableCell>
                                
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
                                    <span className={parseFloat(task.balance) > 0 ? "font-medium text-destructive" : ""}>
                                      ${parseFloat(task.balance).toFixed(2)}
                                    </span>
                                  ) : (
                                    "-"
                                  )}
                                </TableCell>
                                
                                <TableCell>{formatDateLocal(task.taskCompletedAt)}</TableCell>
                                
                                <TableCell>
                                  <div className="font-medium text-sm">{task.completedByFullName}</div>
                                </TableCell>
                                
                                <TableCell className="max-w-xs">
                                  <div className="text-sm text-muted-foreground truncate" title={task.taskCompletedNotes || ""}>
                                    {task.taskCompletedNotes || "-"}
                                  </div>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </ScrollArea>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Complete Task Dialog - Optimized separate component */}
      <CompleteTaskDialog
        open={completeDialogOpen}
        onOpenChange={setCompleteDialogOpen}
        task={selectedTaskToComplete}
        onComplete={handleCompleteTask}
        isPending={completeTaskMutation.isPending}
        t={t}
      />
    </div>
  );
}
