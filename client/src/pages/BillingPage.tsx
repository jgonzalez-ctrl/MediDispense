import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Loader2, RefreshCw, DollarSign, Calendar, CreditCard, Undo2, ArrowUpDown, ArrowUp, ArrowDown, AlertTriangle, TrendingDown, TrendingUp, Trash2, Pencil, Check, X, Download, FileText } from "lucide-react";
import { format } from "date-fns";
import { useT } from "@/i18n/I18nContext";
import type { CashPay, CashPayHistory, CashPayClaim } from "@/../../shared/schema";

// Helper to format dates without timezone issues
// Normalizes date strings before parsing to avoid timezone conversion
function formatDateLocal(dateInput: string | Date | null | undefined): string {
  if (!dateInput) return 'N/A';
  
  try {
    // If already a Date object, format directly
    if (dateInput instanceof Date) {
      if (isNaN(dateInput.getTime())) return 'N/A';
      return format(dateInput, 'MM/dd/yyyy');
    }
    
    // If string, normalize date: if no 'T', add T12:00:00 to avoid timezone issues
    const normalizedDate = dateInput.includes('T') 
      ? dateInput 
      : dateInput.split(' ')[0] + 'T12:00:00';
    
    const date = new Date(normalizedDate);
    if (isNaN(date.getTime())) return 'N/A';
    
    return format(date, 'MM/dd/yyyy');
  } catch {
    return 'N/A';
  }
}

interface BillingDetailModalProps {
  record: CashPay | null;
  isOpen: boolean;
  onClose: () => void;
}

function BillingDetailModal({ record, isOpen, onClose }: BillingDetailModalProps) {
  const { toast } = useToast();
  const t = useT();
  const [copay, setCopay] = useState("");
  const [deductible, setDeductible] = useState("");
  const [coinsurance, setCoinsurance] = useState("");
  const [eobAmount, setEobAmount] = useState("");
  const [initials, setInitials] = useState("");
  const [status, setStatus] = useState("");
  const [claimStatus, setClaimStatus] = useState("");
  const [note, setNote] = useState("");
  
  // Claim editing state
  const [editingClaimId, setEditingClaimId] = useState<string | null>(null);
  const [editClaimEob, setEditClaimEob] = useState("");
  const [editClaimCopay, setEditClaimCopay] = useState("");
  const [editClaimDeductible, setEditClaimDeductible] = useState("");
  const [editClaimCoinsurance, setEditClaimCoinsurance] = useState("");
  
  // Allowance editing state
  const [isEditingAllowance, setIsEditingAllowance] = useState(false);
  const [editAllowanceValue, setEditAllowanceValue] = useState("");

  // Reset form when record changes
  useEffect(() => {
    if (record) {
      setCopay(record.copay || "");
      setDeductible(record.deductible || "");
      setCoinsurance(record.coinsurance || "");
      setEobAmount(record.amount || "");
      setInitials(record.initials || "");
      setStatus(record.status || "");
      setClaimStatus(record.claimStatus || "");
      setNote("");
    }
  }, [record]);

  const { data: history = [] } = useQuery<CashPayHistory[]>({
    queryKey: ["/api/billing/cash-pay", record?.id, "history"],
    enabled: !!record,
  });

  const { data: claims = [], isLoading: claimsLoading } = useQuery<CashPayClaim[]>({
    queryKey: ["/api/billing/cash-pay", record?.id, "claims"],
    enabled: !!record,
  });

  // Extract year and month from appointment date for monthly claims query
  const appointmentYear = record?.appointmentDate ? new Date(record.appointmentDate).getFullYear() : null;
  const appointmentMonth = record?.appointmentDate ? new Date(record.appointmentDate).getMonth() + 1 : null;

  // Fetch all Snowflake claims for the patient in the same month
  const { data: monthClaimsData, isLoading: monthClaimsLoading } = useQuery<{
    success: boolean;
    patientId: string;
    year: number;
    month: number;
    claims: Array<{
      claimId: string;
      claimServiceDate: string;
      copay: number | null;
      deductible: number | null;
      coinsurance: number | null;
      amount: number | null;
      transactionType: string | null;
      transactionReason: string | null;
    }>;
    count: number;
  }>({
    queryKey: ["/api/billing/cash-pay/patient-month-claims", record?.patientId, appointmentYear, appointmentMonth],
    enabled: !!record && !!appointmentYear && !!appointmentMonth,
  });

  const monthClaims = monthClaimsData?.claims || [];

  const updateMutation = useMutation({
    mutationFn: async (data: any) => {
      if (!record) return;
      return await apiRequest("PUT", `/api/billing/cash-pay/${record.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/billing/cash-pay"] });
      toast({
        title: t("common.success"),
        description: t("billing.messages.recordUpdated"),
      });
      onClose();
    },
    onError: (error: Error) => {
      toast({
        title: t("common.error"),
        description: error.message || t("billing.messages.recordUpdateFailed"),
        variant: "destructive",
      });
    },
  });

  const paymentMutation = useMutation({
    mutationFn: async ({ amount, paymentType }: { amount: string; paymentType: 'cash' | 'check' }) => {
      if (!record) return;
      return await apiRequest("POST", `/api/billing/cash-pay/${record.id}/payment`, {
        amount,
        paymentType,
        description: `Payment for ${record.patientFirstName} ${record.patientLastName}`,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/billing/cash-pay"] });
      toast({
        title: t("common.success"),
        description: "Payment processed successfully via Clover",
      });
      onClose();
    },
    onError: (error: Error) => {
      toast({
        title: t("common.error"),
        description: error.message || "Failed to process payment",
        variant: "destructive",
      });
    },
  });

  const refundMutation = useMutation({
    mutationFn: async ({ amount, reason }: { amount: string; reason?: string }) => {
      if (!record) return;
      return await apiRequest("POST", `/api/billing/cash-pay/${record.id}/refund`, {
        amount,
        reason,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/billing/cash-pay"] });
      toast({
        title: t("common.success"),
        description: "Refund processed successfully via Clover",
      });
      onClose();
    },
    onError: (error: Error) => {
      toast({
        title: t("common.error"),
        description: error.message || "Failed to process refund",
        variant: "destructive",
      });
    },
  });

  const selectClaimMutation = useMutation({
    mutationFn: async (claimId: string) => {
      if (!record) return;
      return await apiRequest("POST", `/api/billing/cash-pay/${record.id}/claims/${claimId}/select`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/billing/cash-pay"] });
      queryClient.invalidateQueries({ queryKey: ["/api/billing/cash-pay", record?.id, "claims"] });
      toast({
        title: t("common.success"),
        description: t("billing.messages.claimSelected"),
      });
    },
    onError: (error: Error) => {
      toast({
        title: t("common.error"),
        description: error.message || t("billing.messages.claimSelectionFailed"),
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!record) return;
      return await apiRequest("DELETE", `/api/billing/cash-pay/${record.id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/billing/cash-pay"] });
      toast({
        title: t("common.success"),
        description: t("billing.messages.recordDeleted") || "Registro eliminado exitosamente",
      });
      onClose();
    },
    onError: (error: Error) => {
      toast({
        title: t("common.error"),
        description: error.message || t("billing.messages.recordDeleteFailed") || "Error al eliminar el registro",
        variant: "destructive",
      });
    },
  });

  const updateClaimMutation = useMutation({
    mutationFn: async ({ claimId, data }: { claimId: string; data: any }) => {
      if (!record) return;
      return await apiRequest("PUT", `/api/billing/cash-pay/${record.id}/claims/${claimId}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/billing/cash-pay"] });
      queryClient.invalidateQueries({ queryKey: ["/api/billing/cash-pay", record?.id, "claims"] });
      toast({
        title: t("common.success"),
        description: t("billing.messages.claimUpdated") || "Claim actualizado exitosamente",
      });
      setEditingClaimId(null);
    },
    onError: (error: Error) => {
      toast({
        title: t("common.error"),
        description: error.message || t("billing.messages.claimUpdateFailed") || "Error al actualizar el claim",
        variant: "destructive",
      });
    },
  });

  // Mutation to manually assign a Snowflake claim to this record
  const assignClaimMutation = useMutation({
    mutationFn: async (claim: { claimId: string; claimServiceDate: string; copay: number | null; deductible: number | null; coinsurance: number | null; amount: number | null }) => {
      if (!record) return;
      return await apiRequest("POST", `/api/billing/cash-pay/${record.id}/assign-claim`, claim);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/billing/cash-pay"] });
      queryClient.invalidateQueries({ queryKey: ["/api/billing/cash-pay", record?.id, "claims"] });
      queryClient.invalidateQueries({ queryKey: ["/api/billing/cash-pay/patient-month-claims", record?.patientId, appointmentYear, appointmentMonth] });
      toast({
        title: t("common.success"),
        description: "Claim asignado exitosamente",
      });
    },
    onError: (error: Error) => {
      toast({
        title: t("common.error"),
        description: error.message || "Error al asignar el claim",
        variant: "destructive",
      });
    },
  });

  const startEditingClaim = (claim: CashPayClaim) => {
    setEditingClaimId(claim.id);
    setEditClaimEob(claim.eobBalance || "");
    setEditClaimCopay(claim.copay || "");
    setEditClaimDeductible(claim.deductible || "");
    setEditClaimCoinsurance(claim.coinsurance || "");
  };

  const cancelEditingClaim = () => {
    setEditingClaimId(null);
    setEditClaimEob("");
    setEditClaimCopay("");
    setEditClaimDeductible("");
    setEditClaimCoinsurance("");
  };

  const saveClaimEdit = (claimId: string) => {
    updateClaimMutation.mutate({
      claimId,
      data: {
        eobBalance: editClaimEob || null,
        copay: editClaimCopay || null,
        deductible: editClaimDeductible || null,
        coinsurance: editClaimCoinsurance || null,
      },
    });
  };

  // Allowance update mutation
  const updateAllowanceMutation = useMutation({
    mutationFn: async (newAllowance: string) => {
      if (!record) return;
      return await apiRequest("PUT", `/api/billing/cash-pay/${record.id}`, {
        allowance: newAllowance,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/billing/cash-pay"] });
      toast({
        title: t("common.success"),
        description: t("billing.messages.allowanceUpdated") || "Allowance actualizado exitosamente",
      });
      setIsEditingAllowance(false);
    },
    onError: (error: Error) => {
      toast({
        title: t("common.error"),
        description: error.message || t("billing.messages.allowanceUpdateFailed") || "Error al actualizar allowance",
        variant: "destructive",
      });
    },
  });

  const startEditingAllowance = () => {
    setEditAllowanceValue(record?.allowance || "150");
    setIsEditingAllowance(true);
  };

  const cancelEditingAllowance = () => {
    setIsEditingAllowance(false);
    setEditAllowanceValue("");
  };

  const saveAllowanceEdit = () => {
    updateAllowanceMutation.mutate(editAllowanceValue || "0");
  };

  const handleProcessPayment = () => {
    // Calculate patient due: what patient owes after allowance
    const totalDebt = parseFloat(copay || "0") + 
                      parseFloat(deductible || "0") + 
                      parseFloat(coinsurance || "0");
    const allowance = parseFloat(record?.allowance || "0");
    const patientDue = Math.max(0, totalDebt - allowance);
    
    if (patientDue <= 0) {
      toast({
        title: t("common.error"),
        description: "No amount to collect - allowance covers the total debt",
        variant: "destructive",
      });
      return;
    }
    
    paymentMutation.mutate({ 
      amount: patientDue.toFixed(2), 
      paymentType: 'cash' 
    });
  };

  const handleProcessRefund = () => {
    if (!record?.cloverChargeId) {
      toast({
        title: t("common.error"),
        description: "No payment found to refund",
        variant: "destructive",
      });
      return;
    }
    const refundAmount = prompt("Enter refund amount:");
    if (refundAmount && parseFloat(refundAmount) > 0) {
      const reason = prompt("Enter refund reason (optional):");
      refundMutation.mutate({ 
        amount: refundAmount,
        reason: reason || undefined,
      });
    }
  };

  const handleSubmit = () => {
    if (!initials.trim()) {
      toast({
        title: t("common.error"),
        description: t("billing.messages.initialsRequired"),
        variant: "destructive",
      });
      return;
    }

    updateMutation.mutate({
      copay,
      deductible,
      coinsurance,
      amount: eobAmount,
      initials,
      status,
      claimStatus,
      note: note.trim() || undefined,
    });
  };

  if (!record) return null;

  const totalDebt =
    parseFloat(copay || "0") +
    parseFloat(deductible || "0") +
    parseFloat(coinsurance || "0");
  const allowance = parseFloat(record.allowance || "0");
  // Balance = MAX(0, Allowance - Received)
  // Represents credit remaining from allowance (never negative)
  const balance = Math.max(0, allowance - totalDebt);
  // Patient Due = MAX(0, Received - Allowance)
  // What patient owes when received exceeds allowance
  const patientDue = Math.max(0, totalDebt - allowance);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {t("billing.modal.title")} - {record.patientFirstName} {record.patientLastName}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Patient Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("billing.modal.patientInfo")}</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">{t("billing.modal.appointment")}</span>{" "}
                {record.appointmentDate ? formatDateLocal(record.appointmentDate) : "No date"}
              </div>
              <div>
                <span className="text-muted-foreground">{t("billing.modal.provider")}</span> {record.provider}
              </div>
              <div>
                <span className="text-muted-foreground">{t("billing.modal.insurance")}</span> {record.insurance}
              </div>
              <div>
                <span className="text-muted-foreground">{t("billing.modal.type")}</span> {record.appointmentType}
              </div>
              {record.claimNumber && (
                <div>
                  <span className="text-muted-foreground">{t("billing.modal.claimNumber")}</span> {record.claimNumber}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Payment Entry */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("billing.modal.paymentAmounts")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="copay">{t("billing.modal.copay")}</Label>
                  <Input
                    id="copay"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={copay}
                    onChange={(e) => setCopay(e.target.value)}
                    data-testid="input-copay"
                  />
                </div>
                <div>
                  <Label htmlFor="deductible">{t("billing.modal.deductible")}</Label>
                  <Input
                    id="deductible"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={deductible}
                    onChange={(e) => setDeductible(e.target.value)}
                    data-testid="input-deductible"
                  />
                </div>
                <div>
                  <Label htmlFor="coinsurance">{t("billing.modal.coinsurance")}</Label>
                  <Input
                    id="coinsurance"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={coinsurance}
                    onChange={(e) => setCoinsurance(e.target.value)}
                    data-testid="input-coinsurance"
                  />
                </div>
              </div>

              {/* EOB Amount - Editable */}
              <div className="mt-4">
                <Label htmlFor="eobAmount">{t("billing.table.eobBalance")} (EOB)</Label>
                <Input
                  id="eobAmount"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={eobAmount}
                  onChange={(e) => setEobAmount(e.target.value)}
                  className="max-w-[200px]"
                  data-testid="input-eob-amount"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {t("billing.modal.eobAmountHelp") || "Monto del EOB (Explanation of Benefits)"}
                </p>
              </div>

              {/* Claim Selector - Show only when multiple claims exist */}
              {claims.length > 1 && (
                <div className="border rounded-md p-4 bg-blue-50/50 dark:bg-blue-900/20 border-blue-200 space-y-3">
                  <div className="text-sm font-medium text-blue-700 dark:text-blue-300 mb-2">
                    {t("billing.modal.multipleClaims")}
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    {claims.map((claim) => (
                      <div
                        key={claim.id}
                        className={`
                          p-3 rounded-md border transition-all
                          ${claim.isSelected 
                            ? 'bg-blue-100 dark:bg-blue-900/40 border-blue-400 dark:border-blue-600' 
                            : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700'
                          }
                        `}
                      >
                        {editingClaimId === claim.id ? (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <div className="font-medium text-sm">
                                {t("billing.modal.editClaim") || "Editar"} Claim #{claim.claimId}
                              </div>
                              <div className="flex gap-1">
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => saveClaimEdit(claim.id)}
                                  disabled={updateClaimMutation.isPending}
                                  data-testid={`button-save-claim-${claim.claimId}`}
                                >
                                  {updateClaimMutation.isPending ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                  ) : (
                                    <Check className="w-4 h-4 text-green-600" />
                                  )}
                                </Button>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={cancelEditingClaim}
                                  disabled={updateClaimMutation.isPending}
                                  data-testid={`button-cancel-claim-${claim.claimId}`}
                                >
                                  <X className="w-4 h-4 text-red-600" />
                                </Button>
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <Label className="text-xs">EOB Balance</Label>
                                <Input
                                  type="number"
                                  step="0.01"
                                  placeholder="0.00"
                                  value={editClaimEob}
                                  onChange={(e) => setEditClaimEob(e.target.value)}
                                  className="h-8 text-sm"
                                  data-testid={`input-claim-eob-${claim.claimId}`}
                                />
                              </div>
                              <div>
                                <Label className="text-xs">Copay</Label>
                                <Input
                                  type="number"
                                  step="0.01"
                                  placeholder="0.00"
                                  value={editClaimCopay}
                                  onChange={(e) => setEditClaimCopay(e.target.value)}
                                  className="h-8 text-sm"
                                  data-testid={`input-claim-copay-${claim.claimId}`}
                                />
                              </div>
                              <div>
                                <Label className="text-xs">Deductible</Label>
                                <Input
                                  type="number"
                                  step="0.01"
                                  placeholder="0.00"
                                  value={editClaimDeductible}
                                  onChange={(e) => setEditClaimDeductible(e.target.value)}
                                  className="h-8 text-sm"
                                  data-testid={`input-claim-deductible-${claim.claimId}`}
                                />
                              </div>
                              <div>
                                <Label className="text-xs">Coinsurance</Label>
                                <Input
                                  type="number"
                                  step="0.01"
                                  placeholder="0.00"
                                  value={editClaimCoinsurance}
                                  onChange={(e) => setEditClaimCoinsurance(e.target.value)}
                                  className="h-8 text-sm"
                                  data-testid={`input-claim-coinsurance-${claim.claimId}`}
                                />
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div 
                            className={`cursor-pointer ${selectClaimMutation.isPending ? 'opacity-50' : ''}`}
                            onClick={() => !claim.isSelected && !selectClaimMutation.isPending && selectClaimMutation.mutate(claim.id)}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <div className="font-medium text-sm flex items-center gap-2">
                                Claim #{claim.claimId}
                                {claim.isSelected && (
                                  <Badge variant="outline" className="bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 border-blue-300">
                                    {t("billing.modal.selectedClaim")}
                                  </Badge>
                                )}
                              </div>
                              <div className="flex items-center gap-2">
                                {claim.eobBalance && (
                                  <div className="text-sm font-semibold">
                                    ${parseFloat(claim.eobBalance).toFixed(2)}
                                  </div>
                                )}
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    startEditingClaim(claim);
                                  }}
                                  className="h-7 w-7"
                                  data-testid={`button-edit-claim-${claim.claimId}`}
                                >
                                  <Pencil className="w-3 h-3" />
                                </Button>
                              </div>
                            </div>
                            <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground">
                              {claim.copay && (
                                <div>
                                  <span className="font-medium">Copay:</span> ${parseFloat(claim.copay).toFixed(2)}
                                </div>
                              )}
                              {claim.deductible && (
                                <div>
                                  <span className="font-medium">Deductible:</span> ${parseFloat(claim.deductible).toFixed(2)}
                                </div>
                              )}
                              {claim.coinsurance && (
                                <div>
                                  <span className="font-medium">Coinsurance:</span> ${parseFloat(claim.coinsurance).toFixed(2)}
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Single claim edit option - when only one claim exists */}
              {claims.length === 1 && (
                <div className="border rounded-md p-4 bg-muted/30 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium">Claim #{claims[0].claimId}</div>
                    {editingClaimId === claims[0].id ? (
                      <div className="flex gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => saveClaimEdit(claims[0].id)}
                          disabled={updateClaimMutation.isPending}
                          data-testid="button-save-single-claim"
                        >
                          {updateClaimMutation.isPending ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Check className="w-4 h-4 text-green-600" />
                          )}
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={cancelEditingClaim}
                          disabled={updateClaimMutation.isPending}
                          data-testid="button-cancel-single-claim"
                        >
                          <X className="w-4 h-4 text-red-600" />
                        </Button>
                      </div>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => startEditingClaim(claims[0])}
                        data-testid="button-edit-single-claim"
                      >
                        <Pencil className="w-3 h-3 mr-1" />
                        {t("common.edit") || "Editar"}
                      </Button>
                    )}
                  </div>
                  
                  {editingClaimId === claims[0].id ? (
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label className="text-xs">EOB Balance</Label>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          value={editClaimEob}
                          onChange={(e) => setEditClaimEob(e.target.value)}
                          className="h-8 text-sm"
                          data-testid="input-single-claim-eob"
                        />
                      </div>
                      <div>
                        <Label className="text-xs">Copay</Label>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          value={editClaimCopay}
                          onChange={(e) => setEditClaimCopay(e.target.value)}
                          className="h-8 text-sm"
                          data-testid="input-single-claim-copay"
                        />
                      </div>
                      <div>
                        <Label className="text-xs">Deductible</Label>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          value={editClaimDeductible}
                          onChange={(e) => setEditClaimDeductible(e.target.value)}
                          className="h-8 text-sm"
                          data-testid="input-single-claim-deductible"
                        />
                      </div>
                      <div>
                        <Label className="text-xs">Coinsurance</Label>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          value={editClaimCoinsurance}
                          onChange={(e) => setEditClaimCoinsurance(e.target.value)}
                          className="h-8 text-sm"
                          data-testid="input-single-claim-coinsurance"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-4 gap-2 text-xs">
                      <div>
                        <span className="text-muted-foreground">EOB:</span>
                        <span className="ml-1 font-medium">${parseFloat(claims[0].eobBalance || "0").toFixed(2)}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Copay:</span>
                        <span className="ml-1 font-medium">${parseFloat(claims[0].copay || "0").toFixed(2)}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Deductible:</span>
                        <span className="ml-1 font-medium">${parseFloat(claims[0].deductible || "0").toFixed(2)}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Coinsurance:</span>
                        <span className="ml-1 font-medium">${parseFloat(claims[0].coinsurance || "0").toFixed(2)}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Claim Comparison */}
              {record.claimNumber && record.amount && (
                <div className="border rounded-md p-4 bg-muted/30 space-y-3">
                  <div className="text-sm font-medium mb-2">{t("billing.quickActions.claimComparison")}</div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="space-y-1">
                      <div className="text-muted-foreground">{t("billing.quickActions.totalCollected")}</div>
                      <div className="text-lg font-semibold">${totalDebt.toFixed(2)}</div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-muted-foreground">Claim Amount</div>
                      <div className="text-lg font-semibold">${parseFloat(record.amount).toFixed(2)}</div>
                    </div>
                  </div>
                  {record.amountDifference && parseFloat(record.amountDifference) !== 0 && (
                    <div className="flex items-center gap-2 pt-2 border-t">
                      <div className="flex-1">
                        <div className="text-muted-foreground text-sm">{t("billing.quickActions.difference")}</div>
                        <div className={`text-lg font-bold ${parseFloat(record.amountDifference) > 0 ? 'text-red-600' : 'text-yellow-600'}`}>
                          {parseFloat(record.amountDifference) > 0 ? '+' : ''}${parseFloat(record.amountDifference).toFixed(2)}
                        </div>
                      </div>
                      <div>
                        {record.needsRefund && (
                          <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                            <TrendingDown className="w-3 h-3 mr-1" />
                            {t("billing.quickActions.refundRequired")}
                          </Badge>
                        )}
                        {record.needsCollection && (
                          <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                            <TrendingUp className="w-3 h-3 mr-1" />
                            {t("billing.quickActions.collectionPending")}
                          </Badge>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
              {/* Payment Information */}
              {record.paymentTotal && parseFloat(record.paymentTotal) !== 0 && (
                <div className="border rounded-md p-4 bg-purple-50/50 dark:bg-purple-900/20 border-purple-200">
                  <div className="text-sm font-medium mb-2 text-purple-700 dark:text-purple-300">{t("billing.modal.paymentInfo")}</div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="space-y-1">
                      <div className="text-muted-foreground">{t("billing.modal.totalPaid")}</div>
                      <div className="text-lg font-semibold text-purple-700 dark:text-purple-300">
                        ${parseFloat(record.paymentTotal).toFixed(2)}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-muted-foreground">{t("billing.modal.timesPaid")}</div>
                      <div className="text-lg font-semibold text-purple-700 dark:text-purple-300">
                        {record.paymentCount || 0}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {record.missingClaim && (
                <div className="border rounded-md p-4 bg-orange-50/50 border-orange-200">
                  <div className="flex items-center gap-2 text-orange-700">
                    <AlertTriangle className="w-4 h-4" />
                    <span className="font-medium">Sin Número de Claim</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    Este registro no tiene un claim asignado. No se puede verificar si el monto cobrado es correcto.
                  </p>
                </div>
              )}

              {/* Balance Summary */}
              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{t("billing.modal.totalDebt")}</span>
                  <span className="font-medium">${totalDebt.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">{t("billing.modal.monthlyAllowance")}</span>
                  {isEditingAllowance ? (
                    <div className="flex items-center gap-1">
                      <span className="text-green-600">-$</span>
                      <Input
                        type="number"
                        step="0.01"
                        value={editAllowanceValue}
                        onChange={(e) => setEditAllowanceValue(e.target.value)}
                        className="h-7 w-24 text-sm text-right"
                        data-testid="input-edit-allowance"
                      />
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={saveAllowanceEdit}
                        disabled={updateAllowanceMutation.isPending}
                        className="h-7 w-7"
                        data-testid="button-save-allowance"
                      >
                        {updateAllowanceMutation.isPending ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Check className="w-3 h-3 text-green-600" />
                        )}
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={cancelEditingAllowance}
                        disabled={updateAllowanceMutation.isPending}
                        className="h-7 w-7"
                        data-testid="button-cancel-allowance"
                      >
                        <X className="w-3 h-3 text-red-600" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1">
                      <span className="font-medium text-green-600">
                        -${allowance.toFixed(2)}
                      </span>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={startEditingAllowance}
                        className="h-6 w-6"
                        data-testid="button-edit-allowance"
                      >
                        <Pencil className="w-3 h-3" />
                      </Button>
                    </div>
                  )}
                </div>
                <div className="flex justify-between text-base font-bold border-t pt-2">
                  <span>{t("billing.modal.balance")}</span>
                  <span className="text-green-600 dark:text-green-400">
                    ${balance.toFixed(2)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Monthly Snowflake Claims Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <FileText className="w-4 h-4" />
                Claims del Mes ({appointmentMonth}/{appointmentYear})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {monthClaimsLoading ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  <span className="text-sm text-muted-foreground">Cargando claims...</span>
                </div>
              ) : monthClaims.length === 0 ? (
                <div className="text-sm text-muted-foreground text-center py-4">
                  No hay claims registrados para este paciente en este mes
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="text-xs text-muted-foreground mb-2">
                    {monthClaims.length} claim(s) encontrado(s) en Snowflake
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left py-2 px-2 font-medium">Claim ID</th>
                          <th className="text-left py-2 px-2 font-medium">Fecha</th>
                          <th className="text-right py-2 px-2 font-medium">Copay</th>
                          <th className="text-right py-2 px-2 font-medium">Deducible</th>
                          <th className="text-right py-2 px-2 font-medium">Coinsurance</th>
                          <th className="text-right py-2 px-2 font-medium">Monto</th>
                          <th className="text-center py-2 px-2 font-medium">Acción</th>
                        </tr>
                      </thead>
                      <tbody>
                        {monthClaims.map((claim) => (
                          <tr 
                            key={claim.claimId} 
                            className={`border-b hover:bg-muted/50 ${
                              record?.claimNumber === claim.claimId 
                                ? 'bg-blue-50 dark:bg-blue-900/20' 
                                : ''
                            }`}
                          >
                            <td className="py-2 px-2">
                              <div className="flex items-center gap-1">
                                {claim.claimId}
                                {record?.claimNumber === claim.claimId && (
                                  <Badge variant="outline" className="text-xs bg-blue-100 text-blue-700 border-blue-300">
                                    Actual
                                  </Badge>
                                )}
                              </div>
                            </td>
                            <td className="py-2 px-2">{formatDateLocal(claim.claimServiceDate)}</td>
                            <td className="py-2 px-2 text-right">
                              {claim.copay ? `$${claim.copay.toFixed(2)}` : '-'}
                            </td>
                            <td className="py-2 px-2 text-right">
                              {claim.deductible ? `$${claim.deductible.toFixed(2)}` : '-'}
                            </td>
                            <td className="py-2 px-2 text-right">
                              {claim.coinsurance ? `$${claim.coinsurance.toFixed(2)}` : '-'}
                            </td>
                            <td className="py-2 px-2 text-right font-medium">
                              {claim.amount ? `$${claim.amount.toFixed(2)}` : '-'}
                            </td>
                            <td className="py-2 px-2 text-center">
                              {record?.claimNumber === claim.claimId ? (
                                <Badge variant="secondary" className="text-xs">Asignado</Badge>
                              ) : (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => assignClaimMutation.mutate({
                                    claimId: claim.claimId,
                                    claimServiceDate: claim.claimServiceDate,
                                    copay: claim.copay,
                                    deductible: claim.deductible,
                                    coinsurance: claim.coinsurance,
                                    amount: claim.amount,
                                  })}
                                  disabled={assignClaimMutation.isPending}
                                  data-testid={`button-assign-claim-${claim.claimId}`}
                                >
                                  {assignClaimMutation.isPending ? (
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                  ) : (
                                    "Asignar"
                                  )}
                                </Button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      {monthClaims.length > 1 && (
                        <tfoot>
                          <tr className="font-semibold bg-muted/30">
                            <td className="py-2 px-2" colSpan={2}>Total</td>
                            <td className="py-2 px-2 text-right">
                              ${monthClaims.reduce((sum, c) => sum + (c.copay || 0), 0).toFixed(2)}
                            </td>
                            <td className="py-2 px-2 text-right">
                              ${monthClaims.reduce((sum, c) => sum + (c.deductible || 0), 0).toFixed(2)}
                            </td>
                            <td className="py-2 px-2 text-right">
                              ${monthClaims.reduce((sum, c) => sum + (c.coinsurance || 0), 0).toFixed(2)}
                            </td>
                            <td className="py-2 px-2 text-right">
                              ${monthClaims.reduce((sum, c) => sum + (c.amount || 0), 0).toFixed(2)}
                            </td>
                            <td className="py-2 px-2"></td>
                          </tr>
                        </tfoot>
                      )}
                    </table>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Status and Processing */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t("billing.modal.statusProcessing")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="status">{t("billing.modal.status")}</Label>
                  <Select value={status} onValueChange={setStatus}>
                    <SelectTrigger data-testid="select-status">
                      <SelectValue placeholder={t("billing.modal.status")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">{t("billing.statuses.pending")}</SelectItem>
                      <SelectItem value="collected">{t("billing.statuses.collected")}</SelectItem>
                      <SelectItem value="pending_to_billing_process">{t("billing.statuses.pending_to_billing")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="claimStatus">{t("billing.modal.claimStatus")}</Label>
                  <Select value={claimStatus} onValueChange={setClaimStatus}>
                    <SelectTrigger data-testid="select-claim-status">
                      <SelectValue placeholder={t("billing.modal.claimStatus")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="no_claim">{t("billing.claimStatuses.no_claim")}</SelectItem>
                      <SelectItem value="with_claim">{t("billing.claimStatuses.with_claim")}</SelectItem>
                      <SelectItem value="submitted">{t("billing.claimStatuses.submitted")}</SelectItem>
                      <SelectItem value="processed">{t("billing.claimStatuses.processed")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="initials">{t("billing.modal.yourInitials")}</Label>
                <Input
                  id="initials"
                  placeholder={t("billing.modal.initialsPlaceholder")}
                  value={initials}
                  onChange={(e) => setInitials(e.target.value.toUpperCase())}
                  maxLength={4}
                  data-testid="input-initials"
                />
              </div>

              <div>
                <Label htmlFor="note">{t("billing.modal.notes")}</Label>
                <Textarea
                  id="note"
                  placeholder={t("billing.modal.notesPlaceholder")}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={3}
                  data-testid="input-note"
                />
              </div>
            </CardContent>
          </Card>

          {/* History */}
          {history.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{t("billing.modal.history")}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {history.map((entry) => (
                    <div
                      key={entry.id}
                      className="text-sm border-l-2 border-primary/20 pl-3 py-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{entry.action.replace(/_/g, " ")}</span>
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(entry.createdAt), "MMM dd, HH:mm")}
                        </span>
                      </div>
                      {entry.note && (
                        <p className="text-muted-foreground mt-1">{entry.note}</p>
                      )}
                      {entry.fieldName && (
                        <p className="text-muted-foreground mt-1">
                          {entry.fieldName}: {entry.oldValue} → {entry.newValue}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        {t("billing.modal.by")} {entry.userName || "Unknown"} ({entry.initials})
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Show warning when allowance is exhausted (patient pays out of pocket) */}
        {allowance === 0 && totalDebt > 0 && (
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-md p-3 mb-3">
            <div className="flex items-center gap-2 text-yellow-700 dark:text-yellow-400">
              <AlertTriangle className="w-4 h-4" />
              <span className="font-medium">Allowance Agotado</span>
            </div>
            <p className="text-sm text-yellow-600 dark:text-yellow-500 mt-1">
              El crédito mensual de $150 ha sido agotado. El paciente debe pagar ${totalDebt.toFixed(2)} de su bolsillo.
            </p>
          </div>
        )}

        {/* Show visit number indicator for multi-visit patients */}
        {(record.visitCount || 1) > 1 && (
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-md p-3 mb-3">
            <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400">
              <Calendar className="w-4 h-4" />
              <span className="font-medium">Visita #{record.visitCount} del mes</span>
            </div>
            <p className="text-sm text-blue-600 dark:text-blue-500 mt-1">
              Allowance heredado: ${allowance.toFixed(2)} (del balance de visita anterior)
            </p>
          </div>
        )}

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <div className="flex gap-2 w-full sm:w-auto">
            {/* Show Collect button when patient owes money (negative balance / positive patientDue) */}
            {patientDue > 0 && !record.cloverChargeId && (
              <Button
                variant="default"
                onClick={handleProcessPayment}
                disabled={paymentMutation.isPending}
                data-testid="button-process-payment"
                className="flex-1 sm:flex-initial"
              >
                {paymentMutation.isPending ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <CreditCard className="w-4 h-4 mr-2" />
                )}
                Collect ${patientDue.toFixed(2)}
              </Button>
            )}
            {/* Show Refund button when payment has been processed via Clover */}
            {record.cloverChargeId && !record.cloverRefundId && (
              <Button
                variant="destructive"
                onClick={handleProcessRefund}
                disabled={refundMutation.isPending}
                data-testid="button-refund-payment"
                className="flex-1 sm:flex-initial"
              >
                {refundMutation.isPending ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Undo2 className="w-4 h-4 mr-2" />
                )}
                Refund
              </Button>
            )}
            {/* Show "Already Refunded" indicator */}
            {record.cloverRefundId && (
              <Button
                variant="outline"
                disabled
                className="flex-1 sm:flex-initial opacity-50"
              >
                <Undo2 className="w-4 h-4 mr-2" />
                Refunded (${parseFloat(record.cloverRefundAmount || "0").toFixed(2)})
              </Button>
            )}
          </div>
          <div className="flex gap-2 w-full sm:w-auto sm:ml-auto">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button 
                  variant="destructive"
                  disabled={deleteMutation.isPending}
                  data-testid="button-delete-billing"
                  className="flex-1 sm:flex-initial"
                >
                  {deleteMutation.isPending ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4 mr-2" />
                  )}
                  {t("common.delete") || "Eliminar"}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    {t("billing.modal.confirmDelete") || "¿Eliminar registro?"}
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    {t("billing.modal.confirmDeleteDescription") || 
                      `¿Está seguro que desea eliminar el registro de ${record.patientFirstName} ${record.patientLastName}? Esta acción no se puede deshacer.`}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>{t("common.cancel") || "Cancelar"}</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => deleteMutation.mutate()}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    data-testid="button-confirm-delete"
                  >
                    {t("common.delete") || "Eliminar"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            <Button 
              variant="outline" 
              onClick={onClose} 
              disabled={updateMutation.isPending}
              className="flex-1 sm:flex-initial"
            >
              {t("common.cancel")}
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={updateMutation.isPending}
              data-testid="button-save-billing"
              className="flex-1 sm:flex-initial"
            >
              {updateMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {t("common.save")}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function BillingPage() {
  const { toast } = useToast();
  const t = useT();
  const [selectedMonth, setSelectedMonth] = useState(() => {
    // Default to October 2025 where we have billing data
    return "2025-10";
  });
  const [selectedRecord, setSelectedRecord] = useState<CashPay | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortColumn, setSortColumn] = useState<string>("date");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [quickActionModalOpen, setQuickActionModalOpen] = useState(false);
  const [quickActionType, setQuickActionType] = useState<'collect' | 'refund' | 'notify'>('collect');
  const [emailMessage, setEmailMessage] = useState("");

  const { data: records = [], isLoading } = useQuery<CashPay[]>({
    queryKey: ["/api/billing/cash-pay", selectedMonth],
    queryFn: async () => {
      const response = await fetch(`/api/billing/cash-pay?monthYear=${selectedMonth}`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error('Failed to fetch billing records');
      return response.json();
    },
  });

  const syncMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/billing/cash-pay/sync");
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/billing/cash-pay"] });
      toast({
        title: t("common.success"),
        description: data.message || t("billing.messages.syncComplete"),
      });
    },
    onError: (error: Error) => {
      toast({
        title: t("common.error"),
        description: error.message || t("billing.messages.syncFailed"),
        variant: "destructive",
      });
    },
  });

  const updateAllowancesMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", `/api/billing/cash-pay/allowances/${selectedMonth}`);
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/billing/cash-pay"] });
      toast({
        title: t("common.success"),
        description: data.message || t("billing.messages.allowancesUpdated"),
      });
    },
    onError: (error: Error) => {
      toast({
        title: t("common.error"),
        description: error.message || t("billing.messages.allowancesFailed"),
        variant: "destructive",
      });
    },
  });

  const [deleteMonthDialogOpen, setDeleteMonthDialogOpen] = useState(false);
  const [deleteMonth, setDeleteMonth] = useState<{ month: number; year: number } | null>(null);

  const deleteNoInitialsMutation = useMutation({
    mutationFn: async ({ month, year }: { month: number; year: number }) => {
      return await apiRequest("DELETE", `/api/billing/cash-pay/bulk-delete-no-initials/${month}/${year}`);
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/billing/cash-pay"] });
      toast({
        title: t("common.success"),
        description: data.message || `Se eliminaron ${data.deletedCount} registros sin iniciales`,
      });
      setDeleteMonthDialogOpen(false);
    },
    onError: (error: Error) => {
      toast({
        title: t("common.error"),
        description: error.message || "Error al eliminar registros",
        variant: "destructive",
      });
    },
  });

  const handleRecordClick = (record: CashPay) => {
    setSelectedRecord(record);
    setDetailsOpen(true);
  };

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortDirection("asc");
    }
  };

  const getSortIcon = (column: string) => {
    if (sortColumn !== column) return <ArrowUpDown className="w-3 h-3 ml-1 inline opacity-30" />;
    return sortDirection === "asc" 
      ? <ArrowUp className="w-3 h-3 ml-1 inline" />
      : <ArrowDown className="w-3 h-3 ml-1 inline" />;
  };

  const sortedRecords = [...records].sort((a, b) => {
    let aVal: any;
    let bVal: any;

    switch (sortColumn) {
      case "date":
        try {
          aVal = a.appointmentDate ? new Date(a.appointmentDate).getTime() : 0;
        } catch (e) {
          aVal = 0;
        }
        try {
          bVal = b.appointmentDate ? new Date(b.appointmentDate).getTime() : 0;
        } catch (e) {
          bVal = 0;
        }
        break;
      case "patientId":
        aVal = a.patientId;
        bVal = b.patientId;
        break;
      case "copay":
        aVal = parseFloat(a.copay || "0");
        bVal = parseFloat(b.copay || "0");
        break;
      case "deductible":
        aVal = parseFloat(a.deductible || "0");
        bVal = parseFloat(b.deductible || "0");
        break;
      case "coinsurance":
        aVal = parseFloat(a.coinsurance || "0");
        bVal = parseFloat(b.coinsurance || "0");
        break;
      case "balance":
        aVal = parseFloat(a.balance || "0");
        bVal = parseFloat(b.balance || "0");
        break;
      case "status":
        aVal = a.status || "";
        bVal = b.status || "";
        break;
      default:
        return 0;
    }

    if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
    if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
    return 0;
  });

  const getStatusBadgeVariant = (status: string | null) => {
    switch (status) {
      case "collected":
        return "secondary";
      case "pending_to_billing_process":
        return "destructive";
      case "pending":
        return "outline";
      default:
        return "outline";
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{t("billing.title")}</h1>
          <p className="text-muted-foreground">{t("billing.subtitle")}</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={async () => {
              try {
                const response = await fetch(`/api/billing/cash-pay/export?monthYear=${selectedMonth}`, {
                  method: 'GET',
                  credentials: 'include',
                });
                if (!response.ok) {
                  throw new Error('Export failed');
                }
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `billing-${selectedMonth}.csv`;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
                toast({
                  title: t("common.success"),
                  description: t("billing.exportSuccess") || "Archivo exportado exitosamente",
                });
              } catch (error) {
                toast({
                  title: t("common.error"),
                  description: t("billing.exportError") || "Error al exportar archivo",
                  variant: "destructive",
                });
              }
            }}
            data-testid="button-export-csv"
          >
            <Download className="w-4 h-4 mr-2" />
            {t("billing.exportCSV") || "Exportar CSV"}
          </Button>
          <Button
            variant="outline"
            onClick={() => updateAllowancesMutation.mutate()}
            disabled={updateAllowancesMutation.isPending}
            data-testid="button-update-allowances"
          >
            {updateAllowancesMutation.isPending && (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            )}
            <DollarSign className="w-4 h-4 mr-2" />
            {t("billing.updateAllowances")}
          </Button>
          <Button
            onClick={() => syncMutation.mutate()}
            disabled={syncMutation.isPending}
            data-testid="button-sync-billing"
          >
            {syncMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            <RefreshCw className="w-4 h-4 mr-2" />
            {t("billing.syncFromSnowflake")}
          </Button>
          <AlertDialog open={deleteMonthDialogOpen} onOpenChange={setDeleteMonthDialogOpen}>
            <AlertDialogTrigger asChild>
              <Button
                variant="destructive"
                onClick={() => {
                  const [year, month] = selectedMonth.split('-').map(Number);
                  setDeleteMonth({ month, year });
                  setDeleteMonthDialogOpen(true);
                }}
                data-testid="button-delete-no-initials"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Eliminar Sin Iniciales
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Confirmar Eliminación</AlertDialogTitle>
                <AlertDialogDescription>
                  ¿Está seguro que desea eliminar TODOS los registros sin iniciales del mes {deleteMonth ? format(new Date(deleteMonth.year, deleteMonth.month - 1), "MMMM yyyy") : ""}?
                  <br /><br />
                  <strong className="text-destructive">Esta acción no se puede deshacer.</strong> Solo se eliminarán los registros que NO tienen iniciales asignadas.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => {
                    if (deleteMonth) {
                      deleteNoInitialsMutation.mutate(deleteMonth);
                    }
                  }}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  disabled={deleteNoInitialsMutation.isPending}
                >
                  {deleteNoInitialsMutation.isPending && (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  )}
                  Eliminar Registros
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {/* Month Selector and Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-4">
              <Label htmlFor="month-select">{t("billing.selectMonth")}</Label>
              <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                <SelectTrigger className="w-48" data-testid="select-month">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 12 }, (_, i) => {
                    const date = new Date();
                    date.setMonth(date.getMonth() - i);
                    const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
                    const label = format(date, "MMMM yyyy");
                    return (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex items-center gap-2 flex-1 max-w-md">
              <Label htmlFor="search-patient">{t("common.search")}:</Label>
              <Input
                id="search-patient"
                type="text"
                placeholder={t("billing.searchPlaceholder")}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1"
                data-testid="input-search-patient"
              />
            </div>
            
            <div className="text-sm text-muted-foreground">
              {t("billing.showing")} {records.filter(r => {
                if (!searchTerm) return true;
                const search = searchTerm.toLowerCase();
                return r.patientId.toLowerCase().includes(search) ||
                  r.patientFirstName?.toLowerCase().includes(search) ||
                  r.patientLastName?.toLowerCase().includes(search);
              }).length} {records.length === 1 ? t("billing.patient") : t("billing.patients")}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Patient Records Table */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : records.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            {t("billing.noRecordsFound")} {format(new Date(selectedMonth + "-01"), "MMMM yyyy")}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
              <table className="w-full text-xs border-collapse">
                <thead className="sticky top-0 bg-muted border-b-2 border-border z-10">
                  <tr>
                    <th 
                      className="text-left px-2 py-2 font-semibold border-r border-border uppercase cursor-pointer hover:bg-muted/80"
                      onClick={() => handleSort("date")}
                    >
                      {t("billing.table.date")}
                      {getSortIcon("date")}
                    </th>
                    <th 
                      className="text-left px-2 py-2 font-semibold border-r border-border uppercase cursor-pointer hover:bg-muted/80"
                      onClick={() => handleSort("patientId")}
                    >
                      {t("billing.table.patientId")}
                      {getSortIcon("patientId")}
                    </th>
                    <th className="text-left px-2 py-2 font-semibold border-r border-border uppercase">APPT / PROVIDER</th>
                    <th className="text-left px-2 py-2 font-semibold border-r border-border uppercase">{t("billing.table.insurance")}</th>
                    <th 
                      className="text-right px-2 py-2 font-semibold border-r border-border uppercase cursor-pointer hover:bg-muted/80"
                      onClick={() => handleSort("copay")}
                    >
                      {t("billing.table.copay")}
                      {getSortIcon("copay")}
                    </th>
                    <th 
                      className="text-right px-2 py-2 font-semibold border-r border-border uppercase cursor-pointer hover:bg-muted/80"
                      onClick={() => handleSort("deductible")}
                    >
                      {t("billing.table.deductible")}
                      {getSortIcon("deductible")}
                    </th>
                    <th 
                      className="text-right px-2 py-2 font-semibold border-r border-border uppercase cursor-pointer hover:bg-muted/80"
                      onClick={() => handleSort("coinsurance")}
                    >
                      {t("billing.table.coinsurance")}
                      {getSortIcon("coinsurance")}
                    </th>
                    <th className="text-right px-2 py-2 font-semibold border-r border-border uppercase">{t("billing.table.received")}</th>
                    <th className="text-right px-2 py-2 font-semibold border-r border-border uppercase">{t("billing.table.allowance")}</th>
                    <th 
                      className="text-right px-2 py-2 font-semibold border-r border-border uppercase cursor-pointer hover:bg-muted/80"
                      onClick={() => handleSort("balance")}
                    >
                      {t("billing.table.balance")}
                      {getSortIcon("balance")}
                    </th>
                    <th className="text-right px-2 py-2 font-semibold border-r border-border uppercase">{t("billing.table.patientDue")}</th>
                    <th 
                      className="text-center px-2 py-2 font-semibold border-r border-border uppercase cursor-pointer hover:bg-muted/80"
                      onClick={() => handleSort("status")}
                    >
                      {t("billing.table.status")}
                      {getSortIcon("status")}
                    </th>
                    <th className="text-left px-2 py-2 font-semibold border-r border-border uppercase">{t("billing.table.claimNumber")}</th>
                    <th className="text-left px-2 py-2 font-semibold border-r border-border uppercase">{t("billing.table.eobReceived")}</th>
                    <th className="text-right px-2 py-2 font-semibold border-r border-border uppercase">{t("billing.table.eobBalance")}</th>
                    <th className="text-right px-2 py-2 font-semibold border-r border-border uppercase">{t("billing.table.payment")}</th>
                    <th className="text-right px-2 py-2 font-semibold border-r border-border uppercase">{t("billing.table.difference")}</th>
                    <th className="text-center px-2 py-2 font-semibold uppercase">{t("billing.table.flags")}</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedRecords.filter(record => {
                    if (!searchTerm) return true;
                    const search = searchTerm.toLowerCase();
                    return record.patientId.toLowerCase().includes(search) ||
                      record.patientFirstName?.toLowerCase().includes(search) ||
                      record.patientLastName?.toLowerCase().includes(search);
                  }).map((record, index) => {
                    const balance = parseFloat(record.balance || "0");
                    const copayValue = parseFloat(record.copay || "0");
                    const deductibleValue = parseFloat(record.deductible || "0");
                    const coinsuranceValue = parseFloat(record.coinsurance || "0");
                    const totalDebt = copayValue + deductibleValue + coinsuranceValue;
                    const allowance = parseFloat(record.allowance || "0");
                    const patientDue = Math.max(0, totalDebt - allowance);

                    return (
                      <tr
                        key={record.id}
                        onClick={() => handleRecordClick(record)}
                        className={`border-b hover:bg-muted/50 cursor-pointer ${
                          index % 2 === 0 ? "bg-background" : "bg-muted/20"
                        }`}
                        data-testid={`row-patient-${record.id}`}
                      >
                        <td className="px-2 py-1.5 border-r border-border whitespace-nowrap">
                          {record.appointmentDate ? formatDateLocal(record.appointmentDate) : "-"}
                        </td>
                        <td className="px-2 py-1.5 border-r border-border font-medium text-blue-600">
                          {record.patientId}
                        </td>
                        <td className="px-2 py-1.5 border-r border-border">
                          <div className="text-xs">
                            <div className="font-medium">{record.appointmentType || "-"}</div>
                            <div className="text-muted-foreground">{record.provider || "-"}</div>
                          </div>
                        </td>
                        <td className="px-2 py-1.5 border-r border-border">
                          {record.insurance}
                        </td>
                        <td className={`px-2 py-1.5 text-right border-r border-border ${
                          copayValue > 0 ? "bg-yellow-100 dark:bg-yellow-900/30 font-semibold" : ""
                        }`}>
                          ${copayValue.toFixed(2)}
                        </td>
                        <td className={`px-2 py-1.5 text-right border-r border-border ${
                          deductibleValue > 0 ? "bg-yellow-100 dark:bg-yellow-900/30 font-semibold" : ""
                        }`}>
                          ${deductibleValue.toFixed(2)}
                        </td>
                        <td className={`px-2 py-1.5 text-right border-r border-border ${
                          coinsuranceValue > 0 ? "bg-yellow-100 dark:bg-yellow-900/30 font-semibold" : ""
                        }`}>
                          ${coinsuranceValue.toFixed(2)}
                        </td>
                        <td className="px-2 py-1.5 text-right border-r border-border bg-blue-100 dark:bg-blue-900/30 font-semibold">
                          ${(copayValue + deductibleValue + coinsuranceValue).toFixed(2)}
                        </td>
                        <td className="px-2 py-1.5 text-right border-r border-border text-green-600 dark:text-green-400">
                          ${parseFloat(record.allowance || "0").toFixed(2)}
                        </td>
                        <td className="px-2 py-1.5 text-right border-r border-border font-semibold text-green-600 dark:text-green-400">
                          ${balance.toFixed(2)}
                        </td>
                        <td className="px-2 py-1.5 text-right border-r border-border">
                          {patientDue > 0 ? (
                            <span className="font-semibold text-red-600 dark:text-red-400">
                              ${patientDue.toFixed(2)}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </td>
                        <td className="px-2 py-1.5 text-center border-r border-border">
                          <span className="text-xs font-medium uppercase">
                            {record.status || "pending"}
                          </span>
                        </td>
                        <td className={`px-2 py-1.5 border-r border-border ${
                          record.claimNumber && !isNaN(Number(record.claimNumber)) ? "font-medium" : "text-muted-foreground"
                        }`}>
                          {record.claimNumber && !isNaN(Number(record.claimNumber)) ? record.claimNumber : "-"}
                        </td>
                        <td className={`px-2 py-1.5 border-r border-border text-xs ${
                          record.typeDuplicated
                            ? "font-medium" 
                            : "text-muted-foreground"
                        }`}>
                          {(() => {
                            const typeDup = record.typeDuplicated;
                            const amountVal = record.amount ? parseFloat(record.amount) : null;
                            
                            if (typeDup && amountVal !== null) {
                              return (
                                <div className="flex flex-col gap-0.5">
                                  <div>{typeDup}</div>
                                  <div className={amountVal < 0 ? "text-red-600 dark:text-red-400" : "text-green-600 dark:text-green-400"}>
                                    ${Math.abs(amountVal).toFixed(2)}
                                  </div>
                                </div>
                              );
                            }
                            if (typeDup) {
                              return <div>{typeDup}</div>;
                            }
                            return "-";
                          })()}
                        </td>
                        <td className={`px-2 py-1.5 text-right border-r border-border ${
                          record.amount && parseFloat(record.amount) > 0 
                            ? "bg-green-100 dark:bg-green-900/30 font-semibold" 
                            : record.amount && parseFloat(record.amount) < 0
                            ? "text-red-600 dark:text-red-400 font-semibold"
                            : "text-muted-foreground"
                        }`}>
                          {record.amount 
                            ? `$${parseFloat(record.amount).toFixed(2)}` 
                            : "-"}
                        </td>
                        <td className={`px-2 py-1.5 text-right border-r border-border ${
                          record.paymentTotal && parseFloat(record.paymentTotal) > 0
                            ? "bg-purple-100 dark:bg-purple-900/30 font-semibold"
                            : "text-muted-foreground"
                        }`}>
                          {record.paymentTotal && parseFloat(record.paymentTotal) !== 0
                            ? `$${parseFloat(record.paymentTotal).toFixed(2)}`
                            : "-"}
                        </td>
                        <td className={`px-2 py-1.5 text-right border-r border-border font-semibold ${
                          (() => {
                            const eobBalance = parseFloat(record.amount || "0");
                            const payment = parseFloat(record.paymentTotal || "0");
                            const diff = eobBalance - payment;
                            if (diff > 0) return "text-yellow-600 dark:text-yellow-400"; // Needs collection
                            if (diff < 0) return "text-red-600 dark:text-red-400"; // Needs refund
                            return "text-muted-foreground";
                          })()
                        }`}>
                          {(() => {
                            const eobBalance = parseFloat(record.amount || "0");
                            const payment = parseFloat(record.paymentTotal || "0");
                            const diff = eobBalance - payment;
                            if (diff !== 0) return `$${diff.toFixed(2)}`;
                            return "-";
                          })()}
                        </td>
                        <td className="px-2 py-1.5 text-center">
                          <div className="flex items-center justify-center gap-1">
                            {record.needsRefund && (
                              <Badge 
                                variant="destructive" 
                                className="text-xs cursor-pointer hover-elevate active-elevate-2" 
                                title="Click para procesar devolución"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedRecord(record);
                                  setQuickActionType('refund');
                                  setQuickActionModalOpen(true);
                                }}
                                data-testid={`badge-refund-${record.id}`}
                              >
                                <TrendingDown className="w-3 h-3" />
                              </Badge>
                            )}
                            {record.needsCollection && (
                              <Badge 
                                variant="default" 
                                className="text-xs bg-yellow-600 hover:bg-yellow-700 cursor-pointer hover-elevate active-elevate-2" 
                                title="Click para cobrar"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedRecord(record);
                                  setQuickActionType('collect');
                                  setQuickActionModalOpen(true);
                                }}
                                data-testid={`badge-collect-${record.id}`}
                              >
                                <TrendingUp className="w-3 h-3" />
                              </Badge>
                            )}
                            {record.missingClaim && (
                              <Badge 
                                variant="outline" 
                                className="text-xs cursor-pointer hover-elevate active-elevate-2" 
                                title="Click para notificar"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedRecord(record);
                                  setQuickActionType('notify');
                                  setQuickActionModalOpen(true);
                                }}
                                data-testid={`badge-notify-${record.id}`}
                              >
                                <AlertTriangle className="w-3 h-3 text-orange-500" />
                              </Badge>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      <BillingDetailModal
        record={selectedRecord}
        isOpen={detailsOpen}
        onClose={() => {
          setDetailsOpen(false);
          setSelectedRecord(null);
        }}
      />

      {/* Quick Action Modal */}
      <Dialog open={quickActionModalOpen} onOpenChange={setQuickActionModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {quickActionType === 'collect' && t("billing.quickActions.processPayment")}
              {quickActionType === 'refund' && t("billing.quickActions.processRefund")}
              {quickActionType === 'notify' && t("billing.quickActions.notifyBilling")}
            </DialogTitle>
          </DialogHeader>

          {selectedRecord && (
            <div className="space-y-4">
              {/* Patient Info */}
              <div className="p-3 bg-muted/50 rounded-md space-y-1 text-sm">
                <div>
                  <span className="font-medium">{t("billing.quickActions.patient")}:</span> {selectedRecord.patientFirstName} {selectedRecord.patientLastName}
                </div>
                <div>
                  <span className="font-medium">{t("billing.quickActions.claim")}:</span> {selectedRecord.claimNumber || 'N/A'}
                </div>
                {selectedRecord.appointmentDate && (
                  <div>
                    <span className="font-medium">{t("billing.quickActions.date")}:</span> {formatDateLocal(selectedRecord.appointmentDate)}
                  </div>
                )}
              </div>

              {/* Collect Action */}
              {quickActionType === 'collect' && (
                <div className="space-y-3">
                  <div className="p-3 border rounded-md bg-yellow-50/50 border-yellow-200">
                    <div className="flex items-center gap-2 text-yellow-700 mb-2">
                      <TrendingUp className="w-4 h-4" />
                      <span className="font-medium">{t("billing.quickActions.collectionPending")}</span>
                    </div>
                    <div className="text-sm space-y-1">
                      <div>{t("billing.quickActions.collected")}: ${(parseFloat(selectedRecord.copay || '0') + parseFloat(selectedRecord.deductible || '0') + parseFloat(selectedRecord.coinsurance || '0')).toFixed(2)}</div>
                      <div>Claim: ${selectedRecord.amount ? parseFloat(selectedRecord.amount).toFixed(2) : '0.00'}</div>
                      <div className="font-bold text-base mt-2">
                        {t("billing.quickActions.pending")}: ${selectedRecord.amountDifference ? Math.abs(parseFloat(selectedRecord.amountDifference)).toFixed(2) : '0.00'}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {t("billing.quickActions.confirmCollectionMessage")}
                  </p>
                </div>
              )}

              {/* Refund Action */}
              {quickActionType === 'refund' && (
                <div className="space-y-3">
                  <div className="p-3 border rounded-md bg-red-50/50 border-red-200">
                    <div className="flex items-center gap-2 text-red-700 mb-2">
                      <TrendingDown className="w-4 h-4" />
                      <span className="font-medium">{t("billing.quickActions.refundRequired")}</span>
                    </div>
                    <div className="text-sm space-y-1">
                      <div>{t("billing.quickActions.collected")}: ${(parseFloat(selectedRecord.copay || '0') + parseFloat(selectedRecord.deductible || '0') + parseFloat(selectedRecord.coinsurance || '0')).toFixed(2)}</div>
                      <div>Claim: ${selectedRecord.amount ? parseFloat(selectedRecord.amount).toFixed(2) : '0.00'}</div>
                      <div className="font-bold text-base mt-2">
                        {t("billing.quickActions.toRefund")}: ${selectedRecord.amountDifference ? Math.abs(parseFloat(selectedRecord.amountDifference)).toFixed(2) : '0.00'}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {t("billing.quickActions.confirmRefundMessage")}
                  </p>
                </div>
              )}

              {/* Notify Action */}
              {quickActionType === 'notify' && (
                <div className="space-y-3">
                  <div className="p-3 border rounded-md bg-orange-50/50 border-orange-200">
                    <div className="flex items-center gap-2 text-orange-700 mb-2">
                      <AlertTriangle className="w-4 h-4" />
                      <span className="font-medium">{t("billing.quickActions.noClaimAssigned")}</span>
                    </div>
                    <p className="text-sm">
                      {t("billing.quickActions.noClaimMessage")}
                    </p>
                  </div>
                  <div>
                    <Label htmlFor="email-message">{t("billing.quickActions.messageForBilling")}</Label>
                    <Textarea
                      id="email-message"
                      placeholder={t("billing.quickActions.enterAdditionalInfo")}
                      value={emailMessage}
                      onChange={(e) => setEmailMessage(e.target.value)}
                      rows={4}
                      className="mt-1"
                    />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {t("billing.quickActions.notificationWillBeSent")}
                  </p>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setQuickActionModalOpen(false);
                setEmailMessage("");
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={async () => {
                if (!selectedRecord) return;

                if (quickActionType === 'collect') {
                  const difference = Math.abs(parseFloat(selectedRecord.amountDifference || "0"));
                  if (difference <= 0) {
                    toast({
                      title: t("common.error"),
                      description: t("billing.messages.noAmountToCollect"),
                      variant: "destructive",
                    });
                    return;
                  }

                  try {
                    await apiRequest("POST", `/api/billing/cash-pay/${selectedRecord.id}/payment`, {
                      amount: difference.toFixed(2),
                      paymentType: 'cash',
                    });
                    queryClient.invalidateQueries({ queryKey: ["/api/billing/cash-pay"] });
                    toast({
                      title: t("common.success"),
                      description: t("billing.messages.paymentProcessedSuccess"),
                    });
                    setQuickActionModalOpen(false);
                  } catch (error: any) {
                    toast({
                      title: t("common.error"),
                      description: error.message || t("billing.messages.errorProcessingPayment"),
                      variant: "destructive",
                    });
                  }
                } else if (quickActionType === 'refund') {
                  if (!selectedRecord.cloverChargeId) {
                    toast({
                      title: t("common.error"),
                      description: t("billing.messages.noPaymentToRefund"),
                      variant: "destructive",
                    });
                    return;
                  }

                  const difference = Math.abs(parseFloat(selectedRecord.amountDifference || "0"));
                  if (difference <= 0) {
                    toast({
                      title: t("common.error"),
                      description: t("billing.messages.noAmountToRefund"),
                      variant: "destructive",
                    });
                    return;
                  }

                  try {
                    await apiRequest("POST", `/api/billing/cash-pay/${selectedRecord.id}/refund`, {
                      amount: difference.toFixed(2),
                      reason: "Overcharge detected",
                    });
                    queryClient.invalidateQueries({ queryKey: ["/api/billing/cash-pay"] });
                    toast({
                      title: t("common.success"),
                      description: t("billing.messages.refundProcessedSuccess"),
                    });
                    setQuickActionModalOpen(false);
                  } catch (error: any) {
                    toast({
                      title: t("common.error"),
                      description: error.message || t("billing.messages.errorProcessingRefund"),
                      variant: "destructive",
                    });
                  }
                } else if (quickActionType === 'notify') {
                  try {
                    await apiRequest("POST", `/api/billing/cash-pay/${selectedRecord.id}/notify`, {
                      message: emailMessage || `${t("billing.quickActions.missingClaimForPatient")} ${selectedRecord.patientFirstName} ${selectedRecord.patientLastName}`,
                    });
                    toast({
                      title: t("common.success"),
                      description: t("billing.messages.notificationSent"),
                    });
                    setQuickActionModalOpen(false);
                    setEmailMessage("");
                  } catch (error: any) {
                    toast({
                      title: t("common.error"),
                      description: error.message || t("billing.messages.errorSendingNotification"),
                      variant: "destructive",
                    });
                  }
                }
              }}
            >
              {quickActionType === 'collect' && t("billing.quickActions.processPayment")}
              {quickActionType === 'refund' && t("billing.quickActions.processRefund")}
              {quickActionType === 'notify' && t("billing.quickActions.sendNotification")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
