import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useT } from "@/i18n/I18nContext";
import { CheckCircle, User, Calendar, FileText } from "lucide-react";
import { format } from "date-fns";

interface CompletedTask {
  id: string;
  patientId: string;
  firstName: string | null;
  lastName: string | null;
  appointmentDate: Date | null;
  provider: string | null;
  taskCompletedAt: Date | null;
  taskCompletedBy: string | null;
  taskCompletedByUser: string | null;
  taskCompletedNotes: string | null;
}

export default function TasksCompletadosPage() {
  const t = useT();

  const { data: completedTasks, isLoading } = useQuery<CompletedTask[]>({
    queryKey: ["/api/front-desk/completed-tasks"],
  });

  // Group tasks by provider
  const groupedTasks = completedTasks?.reduce((acc, task) => {
    const provider = task.provider || t("completedTasks.noProvider") || "No Provider";
    if (!acc[provider]) {
      acc[provider] = [];
    }
    acc[provider].push(task);
    return acc;
  }, {} as Record<string, CompletedTask[]>) || {};

  const providers = Object.keys(groupedTasks).sort();

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
          {t("completedTasks.title") || "Completed Tasks"}
        </h1>
        <p className="text-muted-foreground mt-2">
          {t("completedTasks.description") || "View all completed front desk tasks grouped by provider"}
        </p>
      </div>

      {providers.length === 0 && (
        <Card>
          <CardContent className="pt-6 text-center text-muted-foreground">
            <CheckCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>{t("completedTasks.noTasks") || "No completed tasks found"}</p>
          </CardContent>
        </Card>
      )}

      {providers.map((provider) => {
        const tasks = groupedTasks[provider];
        return (
          <Card key={provider}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <User className="h-5 w-5 text-primary" />
                  <span>{provider}</span>
                </div>
                <Badge variant="secondary">
                  {tasks.length} {tasks.length === 1 ? 
                    (t("completedTasks.task") || "task") : 
                    (t("completedTasks.tasks") || "tasks")}
                </Badge>
              </CardTitle>
              <CardDescription>
                {t("completedTasks.tasksFor") || "Completed tasks for"} {provider}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    className="p-4 border rounded-lg hover-elevate active-elevate-2 space-y-3"
                    data-testid={`completed-task-${task.id}`}
                  >
                    {/* Patient Info */}
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold" data-testid={`patient-name-${task.id}`}>
                          {task.firstName} {task.lastName}
                        </p>
                        <p className="text-sm text-muted-foreground" data-testid={`patient-id-${task.id}`}>
                          ID: {task.patientId}
                        </p>
                      </div>
                      <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        {t("completedTasks.completed") || "Completed"}
                      </Badge>
                    </div>

                    {/* Task Details */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                      {/* Appointment Date */}
                      {task.appointmentDate && (
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="text-xs text-muted-foreground">
                              {t("completedTasks.appointmentDate") || "Appointment"}
                            </p>
                            <p className="font-medium" data-testid={`appointment-date-${task.id}`}>
                              {format(new Date(task.appointmentDate), "MM/dd/yyyy")}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Completed By */}
                      {task.taskCompletedByUser && (
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="text-xs text-muted-foreground">
                              {t("completedTasks.completedBy") || "Completed By"}
                            </p>
                            <p className="font-medium" data-testid={`completed-by-${task.id}`}>
                              {task.taskCompletedByUser}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Completed Date */}
                      {task.taskCompletedAt && (
                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-muted-foreground" />
                          <div>
                            <p className="text-xs text-muted-foreground">
                              {t("completedTasks.completedDate") || "Completed On"}
                            </p>
                            <p className="font-medium" data-testid={`completed-date-${task.id}`}>
                              {format(new Date(task.taskCompletedAt), "MM/dd/yyyy HH:mm")}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Notes */}
                    {task.taskCompletedNotes && (
                      <div className="flex items-start gap-2 p-3 bg-muted/50 rounded-md">
                        <FileText className="h-4 w-4 text-muted-foreground mt-0.5" />
                        <div className="flex-1">
                          <p className="text-xs text-muted-foreground mb-1">
                            {t("completedTasks.notes") || "Notes"}
                          </p>
                          <p className="text-sm" data-testid={`notes-${task.id}`}>
                            {task.taskCompletedNotes}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
