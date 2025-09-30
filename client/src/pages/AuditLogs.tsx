import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, ChevronLeft, ChevronRight, Shield } from "lucide-react";
import type { AuditLog } from "@shared/schema";

const ITEMS_PER_PAGE = 50;

const ACTION_COLORS: Record<string, string> = {
  login: "bg-blue-500/10 text-blue-500",
  logout: "bg-gray-500/10 text-gray-500",
  create_order: "bg-green-500/10 text-green-500",
  update_order: "bg-yellow-500/10 text-yellow-500",
  dispense: "bg-purple-500/10 text-purple-500",
  set_appointment: "bg-indigo-500/10 text-indigo-500",
  add_comment: "bg-cyan-500/10 text-cyan-500",
  edit_insurance: "bg-orange-500/10 text-orange-500",
  sync_snowflake: "bg-pink-500/10 text-pink-500",
};

export default function AuditLogs() {
  const [page, setPage] = useState(0);

  const { data: logs, isLoading } = useQuery<AuditLog[]>({
    queryKey: ['/api/audit-logs', page],
    queryFn: async () => {
      const params = new URLSearchParams({
        limit: ITEMS_PER_PAGE.toString(),
        offset: (page * ITEMS_PER_PAGE).toString(),
      });
      
      const response = await fetch(`/api/audit-logs?${params}`);
      if (!response.ok) {
        throw new Error('Failed to fetch audit logs');
      }
      return response.json();
    },
  });

  const hasMorePages = logs && logs.length === ITEMS_PER_PAGE;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-10 h-10 bg-primary/10 rounded-lg">
          <Shield className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Audit Logs</h1>
          <p className="text-sm text-muted-foreground">
            Track all user actions and system changes
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>System Activity</CardTitle>
          <CardDescription>
            View detailed logs of all user actions and modifications
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <>
              {!logs || logs.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">No audit logs on this page</p>
                </div>
              ) : (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Timestamp</TableHead>
                        <TableHead>User</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Action</TableHead>
                        <TableHead>Entity</TableHead>
                        <TableHead>Details</TableHead>
                        <TableHead>IP Address</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {logs.map((log) => (
                        <TableRow key={log.id} data-testid={`row-audit-${log.id}`}>
                          <TableCell className="font-mono text-xs" data-testid={`text-timestamp-${log.id}`}>
                            {log.timestamp ? format(new Date(log.timestamp), "MMM d, yyyy HH:mm:ss") : "-"}
                          </TableCell>
                          <TableCell className="font-medium" data-testid={`text-username-${log.id}`}>
                            {log.userName || "Unknown"}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="capitalize" data-testid={`badge-role-${log.id}`}>
                              {log.userRole?.replace('_', ' ') || "-"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge 
                              className={ACTION_COLORS[log.action] || "bg-gray-500/10 text-gray-500"}
                              data-testid={`badge-action-${log.id}`}
                            >
                              {log.action.replace(/_/g, ' ')}
                            </Badge>
                          </TableCell>
                          <TableCell className="capitalize" data-testid={`text-entity-${log.id}`}>
                            {log.entityType}
                            {log.entityId && (
                              <span className="text-xs text-muted-foreground ml-1">
                                ({log.entityId.slice(0, 8)}...)
                              </span>
                            )}
                          </TableCell>
                          <TableCell className="max-w-xs truncate" data-testid={`text-changes-${log.id}`}>
                            {log.changes ? (
                              <span className="text-xs font-mono text-muted-foreground">
                                {log.changes.slice(0, 50)}
                                {log.changes.length > 50 && "..."}
                              </span>
                            ) : (
                              "-"
                            )}
                          </TableCell>
                          <TableCell className="font-mono text-xs" data-testid={`text-ip-${log.id}`}>
                            {log.ipAddress || "-"}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}

              <div className="flex items-center justify-between mt-4">
                <p className="text-sm text-muted-foreground">
                  Page {page + 1} {hasMorePages && '(more available)'}
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => Math.max(0, p - 1))}
                    disabled={page === 0}
                    data-testid="button-prev-page"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => p + 1)}
                    disabled={!hasMorePages}
                    data-testid="button-next-page"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
