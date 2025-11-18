import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, Package, User, FileText } from "lucide-react";
import type { ApiOrder } from "@/api";

interface OrderCardProps {
  order: ApiOrder;
  onScan?: (orderId: string) => void;
  onPrepare?: (orderId: string) => void;
  onViewDetails?: (orderId: string) => void;
}

const statusColors = {
  pending: "bg-amber-100 text-amber-800 dark:bg-amber-900/20 dark:text-amber-400",
  scanning: "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400",
  prepared: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400",
  dispensed: "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400",
};

// Extract only the brand name from full medication name
// Example: "Apretude 600 mg/3 mL (200 mg/mL) IM suspension, extended release" -> "Apretude"
function getShortMedicationName(fullName: string): string {
  return fullName.split(/\s+\d/)[0].trim();
}

export default function OrderCard({ order, onScan, onPrepare, onViewDetails }: OrderCardProps) {
  const handleScan = () => {
    console.log('Scan triggered for order:', order.id);
    onScan?.(order.id);
  };

  const handlePrepare = () => {
    console.log('Prepare triggered for order:', order.id);
    onPrepare?.(order.id);
  };

  const handleViewDetails = () => {
    console.log('View details triggered for order:', order.id);
    onViewDetails?.(order.id);
  };

  return (
    <Card className="w-full hover-elevate" data-testid={`card-order-${order.id}`}>
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
        <div className="flex items-center gap-2 flex-1">
          <User className="h-4 w-4 text-muted-foreground" />
          <h3 className="font-semibold text-base" data-testid={`text-patient-${order.id}`}>
            {order.patientName}
          </h3>
        </div>
        <div className="flex items-center gap-2">
          {order.isUrgent && (
            <Badge 
              variant="destructive"
              className="bg-red-600 text-white dark:bg-red-700 font-semibold"
              data-testid={`badge-urgent-${order.id}`}
            >
              URGENT
            </Badge>
          )}
          <Badge 
            className={statusColors[order.status as keyof typeof statusColors]} 
            data-testid={`status-order-${order.id}`}
          >
            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 text-muted-foreground" />
            <div>
              <span className="text-muted-foreground">Vacuna:</span>
              <p className="font-medium" data-testid={`text-vaccine-${order.id}`}>
                {getShortMedicationName(order.vaccineName)}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-muted-foreground" />
            <div>
              <span className="text-muted-foreground">NDC:</span>
              <p className="font-mono text-xs" data-testid={`text-ndc-${order.id}`}>
                {order.ndc}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <div>
              <span className="text-muted-foreground">Cantidad:</span>
              <p className="font-medium" data-testid={`text-quantity-${order.id}`}>
                {order.quantity}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <div>
              <span className="text-muted-foreground">Refills:</span>
              <p className="font-medium" data-testid={`text-refills-${order.id}`}>
                {order.refillsRemaining}
              </p>
            </div>
          </div>
        </div>

        {order.prescriber && (
          <div className="pt-2 border-t">
            <span className="text-muted-foreground text-sm">Prescriptor:</span>
            <p className="text-sm font-medium" data-testid={`text-prescriber-${order.id}`}>
              {order.prescriber}
            </p>
          </div>
        )}

        {order.careManagerComment && (
          <div className="pt-2 border-t">
            <span className="text-muted-foreground text-sm">Care Manager:</span>
            <p className="text-sm font-medium" data-testid={`text-cm-comment-${order.id}`}>
              {order.careManagerComment}
            </p>
            {order.careManagerCommentBy && (
              <p className="text-xs text-muted-foreground">
                por {order.careManagerCommentBy} - {order.careManagerCommentType?.replace(/_/g, ' ')}
              </p>
            )}
          </div>
        )}

        <div className="flex flex-wrap gap-2 pt-2">
          {order.status === 'pending' && (
            <Button
              size="sm"
              onClick={handleScan}
              data-testid={`button-scan-${order.id}`}
            >
              Escanear NDC
            </Button>
          )}
          
          {order.status === 'scanning' && (
            <Button
              size="sm"
              variant="secondary"
              onClick={handlePrepare}
              data-testid={`button-prepare-${order.id}`}
            >
              Marcar Preparado
            </Button>
          )}
          
          <Button
            size="sm"
            variant="outline"
            onClick={handleViewDetails}
            data-testid={`button-details-${order.id}`}
          >
            Ver Detalles
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}