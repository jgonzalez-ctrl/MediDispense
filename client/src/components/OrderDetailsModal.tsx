import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { 
  X, 
  User, 
  Package, 
  FileText, 
  Calendar, 
  Clock, 
  UserCheck,
  AlertTriangle,
  CheckCircle,
  Edit,
  Save,
  MessageSquare
} from "lucide-react";
import type { Order } from "@shared/schema";

interface OrderDetailsModalProps {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
  onScan?: (orderId: string) => void;
  onPrepare?: (orderId: string) => void;
  onDispense?: (orderId: string) => void;
}

const statusColors = {
  pending: "bg-amber-100 text-amber-800 dark:bg-amber-900/20 dark:text-amber-400",
  in_process: "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400",
  scanning: "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400",
  prepared: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400",
  dispensed: "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400",
};

// Extract only the brand name from full medication name
// Example: "Apretude 600 mg/3 mL (200 mg/mL) IM suspension, extended release" -> "Apretude"
function getShortMedicationName(fullName: string): string {
  return fullName.split(/\s+\d/)[0].trim();
}

export default function OrderDetailsModal({ 
  order, 
  isOpen, 
  onClose, 
  onScan, 
  onPrepare, 
  onDispense 
}: OrderDetailsModalProps) {
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [editedFields, setEditedFields] = useState<Partial<Order>>({});

  // Fetch Care Manager actions for this patient
  const { data: careManagerActions = [] } = useQuery<any[]>({
    queryKey: ['/api/care-manager/actions', order?.patientId],
    enabled: isOpen && !!order?.patientId,
  });

  // Reset edit state when order changes or modal closes
  useEffect(() => {
    if (isOpen && order) {
      setEditedFields({});
      setIsEditing(false);
    }
  }, [isOpen, order?.id]);

  // Handle Escape key to close modal
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isEditing) {
          setIsEditing(false);
          setEditedFields({});
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [onClose, isEditing]);

  // Update order mutation
  const updateOrderMutation = useMutation({
    mutationFn: async (updates: Partial<Order>) => {
      if (!order) throw new Error('No order selected');
      const res = await apiRequest('PATCH', `/api/orders/${order.id}`, updates);
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Order Updated",
        description: "The order has been successfully updated",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
      setIsEditing(false);
      setEditedFields({});
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update order",
        variant: "destructive",
      });
    },
  });

  const handleScan = () => {
    if (!order) return;
    console.log('Scan action triggered for order:', order.id);
    onScan?.(order.id);
  };

  const handlePrepare = () => {
    if (!order) return;
    console.log('Prepare action triggered for order:', order.id);
    onPrepare?.(order.id);
  };

  const handleDispense = () => {
    if (!order) return;
    console.log('Dispense action triggered for order:', order.id);
    onDispense?.(order.id);
  };

  const handleSave = () => {
    if (Object.keys(editedFields).length === 0) {
      toast({
        title: "No Changes",
        description: "No fields were modified",
      });
      return;
    }
    updateOrderMutation.mutate(editedFields);
  };

  const updateField = (field: keyof Order, value: any) => {
    setEditedFields(prev => ({ ...prev, [field]: value }));
  };

  const getCurrentValue = (field: keyof Order): any => {
    if (!order) return '';
    const value = editedFields[field] !== undefined ? editedFields[field] : order[field];
    // Convert Date objects to string for input fields
    if (value instanceof Date) {
      return value.toISOString().split('T')[0];
    }
    return value;
  };

  const formatDate = (dateString: Date | null) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4" />;
      case 'scanning':
        return <AlertTriangle className="h-4 w-4" />;
      case 'prepared':
        return <CheckCircle className="h-4 w-4" />;
      case 'dispensed':
        return <CheckCircle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  if (!isOpen || !order) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-[100] p-2 sm:p-4" 
      data-testid="modal-order-details"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <Card 
        className="w-full max-w-full sm:max-w-2xl max-h-[95vh] sm:max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
        tabIndex={-1}
      >
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
          <CardTitle className="text-lg sm:text-xl font-semibold flex items-center gap-2">
            <FileText className="h-4 w-4 sm:h-5 sm:w-5" />
            <span className="hidden sm:inline">Order Details</span>
            <span className="sm:hidden">Order</span>
          </CardTitle>
          <div className="flex items-center gap-1 sm:gap-2">
            {isEditing ? (
              <Button
                variant="default"
                size="sm"
                onClick={handleSave}
                disabled={updateOrderMutation.isPending}
                data-testid="button-save-order"
              >
                <Save className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">{updateOrderMutation.isPending ? "Saving..." : "Save"}</span>
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditing(true)}
                data-testid="button-edit-order"
              >
                <Edit className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">Edit</span>
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              data-testid="button-close-details"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Status */}
          <div className="flex items-center justify-center">
            {isEditing ? (
              <div className="w-full max-w-xs">
                <Label className="text-sm text-muted-foreground mb-2 block">Status</Label>
                <Select
                  value={getCurrentValue('status') as string}
                  onValueChange={(value) => updateField('status', value)}
                >
                  <SelectTrigger data-testid="select-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="in_process">In Process</SelectItem>
                    <SelectItem value="prepared">Prepared</SelectItem>
                    <SelectItem value="dispensed">Dispensed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            ) : (
              <Badge 
                className={`${statusColors[order.status as keyof typeof statusColors]} flex items-center gap-1`}
                data-testid="status-order-detail"
              >
                {getStatusIcon(order.status)}
                {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
              </Badge>
            )}
          </div>

          <Separator />

          {/* Patient Information */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <User className="h-5 w-5" />
              Patient Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-sm text-muted-foreground">First Name</Label>
                {isEditing ? (
                  <Input
                    value={getCurrentValue('firstName') || ''}
                    onChange={(e) => updateField('firstName', e.target.value)}
                    data-testid="input-first-name"
                  />
                ) : (
                  <p className="font-medium" data-testid="text-first-name">
                    {order.firstName || 'N/A'}
                  </p>
                )}
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">Last Name</Label>
                {isEditing ? (
                  <Input
                    value={getCurrentValue('lastName') || ''}
                    onChange={(e) => updateField('lastName', e.target.value)}
                    data-testid="input-last-name"
                  />
                ) : (
                  <p className="font-medium" data-testid="text-last-name">
                    {order.lastName || 'N/A'}
                  </p>
                )}
              </div>
            </div>
          </div>

          <Separator />

          {/* Vaccine Information */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Package className="h-5 w-5" />
              Vaccine Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-sm text-muted-foreground">Vaccine Name</Label>
                {isEditing ? (
                  <Input
                    value={getCurrentValue('vaccineName') || ''}
                    onChange={(e) => updateField('vaccineName', e.target.value)}
                    data-testid="input-vaccine-name"
                  />
                ) : (
                  <p className="font-medium" data-testid="text-vaccine-detail">
                    {getShortMedicationName(order.vaccineName)}
                  </p>
                )}
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">NDC Code</Label>
                {isEditing ? (
                  <Input
                    value={getCurrentValue('ndc') || ''}
                    onChange={(e) => updateField('ndc', e.target.value)}
                    data-testid="input-ndc"
                  />
                ) : (
                  <p className="font-mono text-sm bg-muted px-2 py-1 rounded" data-testid="text-ndc-detail">
                    {order.ndc || 'N/A'}
                  </p>
                )}
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">Quantity</Label>
                {isEditing ? (
                  <Input
                    type="number"
                    value={getCurrentValue('quantity') || ''}
                    onChange={(e) => updateField('quantity', parseInt(e.target.value) || 0)}
                    data-testid="input-quantity"
                  />
                ) : (
                  <p className="font-medium" data-testid="text-quantity-detail">
                    {order.quantity}
                  </p>
                )}
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">Refills</Label>
                {isEditing ? (
                  <Input
                    type="number"
                    value={getCurrentValue('refills') || ''}
                    onChange={(e) => updateField('refills', parseInt(e.target.value) || 0)}
                    data-testid="input-refills"
                  />
                ) : (
                  <p className="font-medium" data-testid="text-refills-detail">
                    {order.refills}
                  </p>
                )}
              </div>
            </div>
          </div>

          <Separator />

          {/* Prescription Information */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <UserCheck className="h-5 w-5" />
              Prescription Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-sm text-muted-foreground">Prescriber</Label>
                {isEditing ? (
                  <Input
                    value={getCurrentValue('prescriber') || ''}
                    onChange={(e) => updateField('prescriber', e.target.value)}
                    data-testid="input-prescriber"
                  />
                ) : (
                  <p className="font-medium" data-testid="text-prescriber-detail">
                    {order.prescriber || 'Not specified'}
                  </p>
                )}
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Order Date</p>
                <p className="text-sm" data-testid="text-order-date">
                  {formatDate(order.orderDate)}
                </p>
              </div>
              {order.dueDate && (
                <div>
                  <p className="text-sm text-muted-foreground">Due Date</p>
                  <p className="text-sm" data-testid="text-due-date">
                    {formatDate(order.dueDate)}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Appointment Date */}
          {order.appointmentDate && (
            <>
              <Separator />
              <div className="space-y-2">
                <h3 className="font-semibold flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Appointment Date
                </h3>
                <p className="text-sm bg-green-50 dark:bg-green-950/20 text-green-800 dark:text-green-400 p-3 rounded-md font-medium" data-testid="text-appointment-date">
                  {formatDate(order.appointmentDate)}
                </p>
              </div>
            </>
          )}

          {/* Comments */}
          {order.comments && (
            <>
              <Separator />
              <div className="space-y-2">
                <h3 className="font-semibold flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Comments
                </h3>
                <div className="bg-muted p-3 rounded-md space-y-1">
                  <p className="text-sm" data-testid="text-comments">
                    {order.comments}
                  </p>
                  {order.commentAuthor && (
                    <p className="text-xs text-muted-foreground italic" data-testid="text-comment-author">
                      — {order.commentAuthor}
                    </p>
                  )}
                </div>
              </div>
            </>
          )}

          {/* Notes */}
          {order.notes && (
            <>
              <Separator />
              <div className="space-y-2">
                <h3 className="font-semibold">Notes</h3>
                <p className="text-sm bg-muted p-3 rounded-md" data-testid="text-notes">
                  {order.notes}
                </p>
              </div>
            </>
          )}

          {/* Care Manager History */}
          {careManagerActions && careManagerActions.length > 0 && (
            <>
              <Separator />
              <div className="space-y-3">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Care Manager Notes
                </h3>
                <div className="space-y-3 bg-blue-50 dark:bg-blue-950/30 p-4 rounded-md max-h-60 overflow-y-auto">
                  {careManagerActions.map((action: any, idx: number) => (
                    <div key={idx} className="flex items-start gap-2 text-sm border-b border-blue-200 dark:border-blue-800 pb-2 last:border-0">
                      <MessageSquare className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-sm">{(action.actionType || '').replace(/_/g, ' ')}</span>
                          <Badge variant="outline" className="text-xs">
                            {action.createdBy || 'Unknown'}
                          </Badge>
                        </div>
                        <p className="text-sm">{action.comment}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(action.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Activity History / Audit Trail */}
          {(order.appointmentAssignedBy || order.appointmentConfirmedBy || order.ndcAssignedBy || order.dispensedBy || order.commentAuthorId || order.commentAuthor) && (
            <>
              <Separator />
              <div className="space-y-3">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Activity History
                </h3>
                <div className="space-y-2 bg-muted/50 p-4 rounded-md">
                  {order.ndcAssignedBy && (
                    <div className="flex items-start gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-blue-500 mt-0.5" />
                      <div>
                        <span className="font-medium">NDC Assigned</span>
                        <span className="text-muted-foreground ml-1">by User ID: {order.ndcAssignedBy}</span>
                      </div>
                    </div>
                  )}
                  {order.appointmentAssignedBy && (
                    <div className="flex items-start gap-2 text-sm">
                      <Calendar className="h-4 w-4 text-green-500 mt-0.5" />
                      <div>
                        <span className="font-medium">Appointment Scheduled</span>
                        <span className="text-muted-foreground ml-1">by User ID: {order.appointmentAssignedBy}</span>
                      </div>
                    </div>
                  )}
                  {order.appointmentConfirmedBy && (
                    <div className="flex items-start gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                      <div>
                        <span className="font-medium">Appointment Confirmed</span>
                        <span className="text-muted-foreground ml-1">by User ID: {order.appointmentConfirmedBy}</span>
                      </div>
                    </div>
                  )}
                  {order.dispensedBy && (
                    <div className="flex items-start gap-2 text-sm">
                      <Package className="h-4 w-4 text-purple-500 mt-0.5" />
                      <div>
                        <span className="font-medium">Medication Dispensed</span>
                        <span className="text-muted-foreground ml-1">by User ID: {order.dispensedBy}</span>
                        {order.dispenseDate && (
                          <span className="text-muted-foreground ml-1">on {formatDate(order.dispenseDate)}</span>
                        )}
                      </div>
                    </div>
                  )}
                  {(order.commentAuthorId || order.commentAuthor) && (
                    <div className="flex items-start gap-2 text-sm">
                      <FileText className="h-4 w-4 text-amber-500 mt-0.5" />
                      <div>
                        <span className="font-medium">Comment Added</span>
                        <span className="text-muted-foreground ml-1">
                          by {order.commentAuthor || (order.commentAuthorId ? `User ID: ${order.commentAuthorId}` : 'Unknown')}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          <Separator />

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-2">
            {order.status === 'pending' && (
              <Button
                onClick={handleScan}
                className="flex items-center gap-2"
                data-testid="button-scan-detail"
              >
                <FileText className="h-4 w-4" />
                Scan NDC
              </Button>
            )}
            
            {order.status === 'scanning' && (
              <Button
                onClick={handlePrepare}
                variant="secondary"
                className="flex items-center gap-2"
                data-testid="button-prepare-detail"
              >
                <CheckCircle className="h-4 w-4" />
                Mark as Ready to Schedule
              </Button>
            )}
            
            {order.status === 'prepared' && (
              <Button
                onClick={handleDispense}
                className="flex items-center gap-2"
                data-testid="button-dispense-detail"
              >
                <Package className="h-4 w-4" />
                Dispense Vaccine
              </Button>
            )}
            
            <Button
              variant="outline"
              onClick={onClose}
              data-testid="button-close-detail"
            >
              Close
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}