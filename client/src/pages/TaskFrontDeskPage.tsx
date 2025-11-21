import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Calendar, Users, DollarSign, Filter } from "lucide-react";
import { format, startOfWeek, endOfWeek, isWithinInterval } from "date-fns";
import { useT } from "@/i18n/I18nContext";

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
}

function formatDateLocal(dateInput: string | Date | null | undefined): string {
  if (!dateInput) return "N/A";

  try {
    if (dateInput instanceof Date) {
      if (isNaN(dateInput.getTime())) return "N/A";
      return format(dateInput, "MM/dd/yyyy");
    }

    const normalizedDate = dateInput.includes("T")
      ? dateInput
      : dateInput.split(" ")[0] + "T12:00:00";

    const date = new Date(normalizedDate);
    if (isNaN(date.getTime())) return "N/A";

    return format(date, "MM/dd/yyyy");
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
                        const isBlissCares =
                          task.insurance?.toUpperCase().includes("BLISS") || false;
                        const needsSignature =
                          isBlissCares && task.sigExpirationDate
                            ? new Date(task.sigExpirationDate) < new Date()
                            : false;

                        return (
                          <div
                            key={`${task.patientId}-${task.appointmentDate}`}
                            className="border rounded-lg p-4 space-y-3"
                          >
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

                            {/* BLISS CARES Warning */}
                            {needsSignature && (
                              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded p-2 text-sm text-red-700 dark:text-red-400">
                                ⚠️ {t("frontDesk.signatureRequired")}
                              </div>
                            )}

                            {/* Payment Info */}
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
                                    {task.copay && task.copay > 0 && (
                                      <SelectItem value="copay">{t("frontDesk.copay")}</SelectItem>
                                    )}
                                    {task.deductible && task.deductible > 0 && (
                                      <SelectItem value="deductible">
                                        {t("frontDesk.deductible")}
                                      </SelectItem>
                                    )}
                                    {task.coinsurance && task.coinsurance > 0 && (
                                      <SelectItem value="coinsurance">
                                        {t("frontDesk.coinsurance")}
                                      </SelectItem>
                                    )}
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
                                    !paymentAmounts[task.patientId]?.amount
                                  }
                                >
                                  <DollarSign className="h-4 w-4 mr-2" />
                                  {t("frontDesk.process")}
                                </Button>
                              </div>
                            </div>

                            {/* Notes */}
                            {task.notes && (
                              <div className="text-xs text-muted-foreground bg-muted/50 p-2 rounded">
                                📝 {task.notes}
                              </div>
                            )}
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
