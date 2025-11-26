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
    <Card className="hover-elevate w-full">
      <CardContent className="p-3">
        <div className="flex items-center gap-2 w-full">
          <div className="flex-1 min-w-0 overflow-hidden">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-base truncate">
                {getShortMedicationName(order.vaccineName)}
              </h3>
              {order.isUrgent && (
                <Badge 
                  variant="destructive"
                  className="bg-red-600 text-white dark:bg-red-700 font-semibold text-xs flex-shrink-0"
                  data-testid={`badge-urgent-mobile-${order.id}`}
                >
                  URGENT
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground truncate">
              {order.patientId}
            </p>
            {order.careManagerComment && (
              <div className="mt-1 p-2 bg-amber-50 dark:bg-amber-900/20 rounded text-xs border border-amber-200 dark:border-amber-700">
                <span className="font-semibold text-amber-800 dark:text-amber-400">Care Manager:</span>
                <p className="text-amber-900 dark:text-amber-300 truncate" data-testid={`text-cm-comment-mobile-${order.id}`}>
                  {order.careManagerComment}
                </p>
                {order.careManagerCommentBy && (
                  <p className="text-amber-700 dark:text-amber-500">
                    por {order.careManagerCommentBy} - {order.careManagerCommentType?.replace(/_/g, ' ')}
                  </p>
                )}
              </div>
            )}
          </div>
          <div className="flex-shrink-0">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8" data-testid={`button-menu-mobile-${order.id}`}>
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {hasCapability(user?.role, 'addNdc') && (
                  <DropdownMenuItem onClick={() => onNdcCapture(order)}>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Confirm
                  </DropdownMenuItem>
                )}
                {hasCapability(user?.role, 'dispense') && (
                  <DropdownMenuItem onClick={() => onDispense(order)}>
                    <Package className="h-4 w-4 mr-2" />
                    Dispense
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={() => onViewDetails(order)}>
                  <FileText className="h-4 w-4 mr-2" />
                  Details
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
