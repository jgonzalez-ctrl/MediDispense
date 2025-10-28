import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Package, FileText, Clock, CheckCircle, AlertCircle, Calendar, MoreVertical, Edit, Trash2, CreditCard
} from "lucide-react";
import type { ApiOrder } from "@/api";
import type { UserRole } from "@/lib/capabilities";

interface MobileOrderCardProps {
  order: ApiOrder;
  statusBadgeClass: string;
  injectionStatus: any;
  user: any;
  hasCapability: (role: UserRole | undefined, capability: "editOrder" | "deleteOrder" | "viewOrders" | "setAppointment" | "addComment" | "editInsurance" | "setDispenseDate" | "addNdc" | "dispense" | "viewAudit" | "manageUsers") => boolean;
  onNdcCapture: (order: ApiOrder) => void;
  onDispense: (order: ApiOrder) => void;
  onViewDetails: (order: ApiOrder) => void;
  onSetAppointment: (order: ApiOrder) => void;
  onAddComment: (order: ApiOrder) => void;
  onEditInsurance: (order: ApiOrder) => void;
  onEditOrder: (order: ApiOrder) => void;
  onPrintId: (order: ApiOrder) => void;
  onDelete: (order: ApiOrder) => void;
  getShortMedicationName: (name: string) => string;
  getDisplayInsurance: (primary: string | null, secondary: string | null) => { primary: string; secondary: string | null };
}

export default function MobileOrderCard({
  order,
  statusBadgeClass,
  injectionStatus,
  user,
  hasCapability,
  onNdcCapture,
  onDispense,
  onViewDetails,
  onSetAppointment,
  onAddComment,
  onEditInsurance,
  onEditOrder,
  onPrintId,
  onDelete,
  getShortMedicationName,
  getDisplayInsurance
}: MobileOrderCardProps) {
  const displayInsurance = getDisplayInsurance(
    order.insurancePrimary || null,
    order.insuranceSecondary || null
  );

  return (
    <Card className="hover-elevate">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-lg truncate">
              {getShortMedicationName(order.vaccineName)}
            </h3>
            <p className="text-sm text-muted-foreground font-mono">
              Patient: {order.patientId}
            </p>
          </div>
          <div className="flex gap-1">
            {(hasCapability(user?.role, 'setAppointment') || hasCapability(user?.role, 'addComment') || hasCapability(user?.role, 'editInsurance') || hasCapability(user?.role, 'editOrder') || hasCapability(user?.role, 'deleteOrder') || user?.role === 'care_manager') && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" data-testid={`button-menu-mobile-${order.id}`}>
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {hasCapability(user?.role, 'setAppointment') && (
                    <DropdownMenuItem onClick={() => onSetAppointment(order)}>
                      <Calendar className="h-4 w-4 mr-2" />
                      Set Appointment
                    </DropdownMenuItem>
                  )}
                  {hasCapability(user?.role, 'addComment') && (
                    <DropdownMenuItem onClick={() => onAddComment(order)}>
                      <FileText className="h-4 w-4 mr-2" />
                      Add Comment
                    </DropdownMenuItem>
                  )}
                  {hasCapability(user?.role, 'editInsurance') && (
                    <DropdownMenuItem onClick={() => onEditInsurance(order)}>
                      <FileText className="h-4 w-4 mr-2" />
                      Edit Insurance
                    </DropdownMenuItem>
                  )}
                  {hasCapability(user?.role, 'editOrder') && (
                    <DropdownMenuItem onClick={() => onEditOrder(order)}>
                      <Edit className="h-4 w-4 mr-2" />
                      Edit Order
                    </DropdownMenuItem>
                  )}
                  {(user?.role === 'care_manager' || user?.role === 'admin') && (
                    <DropdownMenuItem onClick={() => onPrintId(order)}>
                      <CreditCard className="h-4 w-4 mr-2" />
                      Print ID
                    </DropdownMenuItem>
                  )}
                  {hasCapability(user?.role, 'deleteOrder') && (
                    <DropdownMenuItem onClick={() => onDelete(order)} className="text-red-600 dark:text-red-400">
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete Order
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Status and Injection Alerts */}
        <div className="flex flex-wrap gap-2">
          <Badge className={statusBadgeClass}>
            {order.status === 'dispensed' ? (
              'DISPENSED'
            ) : order.comments ? (
              <>
                <FileText className="h-3 w-3 mr-1" />
                WITH COMMENTS
              </>
            ) : order.appointmentDate ? (
              <>
                <Calendar className="h-3 w-3 mr-1" />
                SCHEDULED
              </>
            ) : order.status === 'prepared' ? (
              'Ready to Schedule'
            ) : (
              order.status
            )}
          </Badge>
          {injectionStatus[order.patientId]?.hasUpcoming && (
            <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-300 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-700">
              <Clock className="h-3 w-3 mr-1" />
              Injection Due Soon
            </Badge>
          )}
          {injectionStatus[order.patientId]?.hasMissed && (
            <Badge variant="outline" className="text-xs bg-red-50 text-red-700 border-red-300 dark:bg-red-900/20 dark:text-red-400 dark:border-red-700">
              <AlertCircle className="h-3 w-3 mr-1" />
              Missed Injection
            </Badge>
          )}
        </div>

        {/* Order Details */}
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">NDC:</span>
            <span className="font-mono">{order.ndc || '—'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Refills:</span>
            <Badge variant="outline" className="h-5">{order.refills || 0}</Badge>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Created:</span>
            <span className="text-xs">{new Date(order.orderDate).toLocaleDateString()}</span>
          </div>
          {order.prescriber && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Prescriber:</span>
              <span className="truncate max-w-[180px]" title={order.prescriber}>{order.prescriber}</span>
            </div>
          )}
          <div className="flex flex-col gap-1">
            <span className="text-muted-foreground">Insurance:</span>
            <div className="text-sm pl-2">
              <div className="font-medium truncate" title={displayInsurance.primary}>
                {displayInsurance.primary}
              </div>
              {displayInsurance.secondary && (
                <div className="text-muted-foreground text-xs truncate" title={displayInsurance.secondary}>
                  {displayInsurance.secondary}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-2 pt-2">
          {hasCapability(user?.role, 'addNdc') && (
            <Button variant="secondary" size="sm" onClick={() => onNdcCapture(order)} className="flex-1" data-testid={`button-ndc-capture-mobile-${order.id}`}>
              <CheckCircle className="h-4 w-4 mr-1" /> Confirm
            </Button>
          )}
          {hasCapability(user?.role, 'dispense') && (
            <Button variant="default" size="sm" onClick={() => onDispense(order)} className="flex-1">
              Dispense
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={() => onViewDetails(order)} className="flex-1">
            Details
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
