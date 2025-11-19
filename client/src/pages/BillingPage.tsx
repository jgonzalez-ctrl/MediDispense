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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Loader2, RefreshCw, DollarSign, Calendar } from "lucide-react";
import { format } from "date-fns";
import type { CashPay, CashPayHistory } from "@/../../shared/schema";

interface BillingDetailModalProps {
  record: CashPay | null;
  isOpen: boolean;
  onClose: () => void;
}

function BillingDetailModal({ record, isOpen, onClose }: BillingDetailModalProps) {
  const { toast } = useToast();
  const [copay, setCopay] = useState("");
  const [deductible, setDeductible] = useState("");
  const [coinsurance, setCoinsurance] = useState("");
  const [initials, setInitials] = useState("");
  const [status, setStatus] = useState("");
  const [claimStatus, setClaimStatus] = useState("");
  const [note, setNote] = useState("");

  // Reset form when record changes
  useEffect(() => {
    if (record) {
      setCopay(record.copay || "");
      setDeductible(record.deductible || "");
      setCoinsurance(record.coinsurance || "");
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

  const updateMutation = useMutation({
    mutationFn: async (data: any) => {
      if (!record) return;
      return await apiRequest("PUT", `/api/billing/cash-pay/${record.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/billing/cash-pay"] });
      toast({
        title: "Success",
        description: "Billing record updated successfully",
      });
      onClose();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update billing record",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    if (!initials.trim()) {
      toast({
        title: "Required Field",
        description: "Please enter your initials",
        variant: "destructive",
      });
      return;
    }

    updateMutation.mutate({
      copay,
      deductible,
      coinsurance,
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
  const balance = totalDebt - allowance;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            Billing Details - {record.patientFirstName} {record.patientLastName}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Patient Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Patient Information</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Appointment:</span>{" "}
                {format(new Date(record.appointmentDate), "MMM dd, yyyy")}
              </div>
              <div>
                <span className="text-muted-foreground">Provider:</span> {record.provider}
              </div>
              <div>
                <span className="text-muted-foreground">Insurance:</span> {record.insurance}
              </div>
              <div>
                <span className="text-muted-foreground">Type:</span> {record.appointmentType}
              </div>
              {record.claimNumber && (
                <div>
                  <span className="text-muted-foreground">Claim #:</span> {record.claimNumber}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Payment Entry */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Payment Amounts</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="copay">Copay</Label>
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
                  <Label htmlFor="deductible">Deductible</Label>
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
                  <Label htmlFor="coinsurance">Coinsurance</Label>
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

              {/* Balance Summary */}
              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Total Debt:</span>
                  <span className="font-medium">${totalDebt.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Monthly Allowance:</span>
                  <span className="font-medium text-green-600">
                    -${allowance.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold border-t pt-2">
                  <span>Balance:</span>
                  <span className={balance > 0 ? "text-red-600" : "text-green-600"}>
                    ${balance.toFixed(2)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Status and Processing */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Status & Processing</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="status">Status</Label>
                  <Select value={status} onValueChange={setStatus}>
                    <SelectTrigger data-testid="select-status">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="pending_to_billing">Pending to Billing Process</SelectItem>
                      <SelectItem value="collected">Collected</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="claimStatus">Claim Status</Label>
                  <Select value={claimStatus} onValueChange={setClaimStatus}>
                    <SelectTrigger data-testid="select-claim-status">
                      <SelectValue placeholder="Select claim status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="no_claim">No Claim</SelectItem>
                      <SelectItem value="with_claim">With Claim</SelectItem>
                      <SelectItem value="submitted">Submitted</SelectItem>
                      <SelectItem value="processed">Processed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="initials">Your Initials (Required)</Label>
                <Input
                  id="initials"
                  placeholder="e.g., JD"
                  value={initials}
                  onChange={(e) => setInitials(e.target.value.toUpperCase())}
                  maxLength={4}
                  data-testid="input-initials"
                />
              </div>

              <div>
                <Label htmlFor="note">Notes (Optional)</Label>
                <Textarea
                  id="note"
                  placeholder="Add any notes about this transaction..."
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
                <CardTitle className="text-base">History</CardTitle>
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
                        By: {entry.userName || "Unknown"} ({entry.initials})
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={updateMutation.isPending}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={updateMutation.isPending}
            data-testid="button-save-billing"
          >
            {updateMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function BillingPage() {
  const { toast } = useToast();
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  });
  const [selectedRecord, setSelectedRecord] = useState<CashPay | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const { data: records = [], isLoading } = useQuery<CashPay[]>({
    queryKey: ["/api/billing/cash-pay", { monthYear: selectedMonth }],
  });

  const syncMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/billing/cash-pay/sync");
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/billing/cash-pay"] });
      toast({
        title: "Sync Complete",
        description: data.message || "Billing data synchronized successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Sync Failed",
        description: error.message || "Failed to sync billing data",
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
        title: "Allowances Updated",
        description: data.message || "Monthly allowances updated successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Update Failed",
        description: error.message || "Failed to update allowances",
        variant: "destructive",
      });
    },
  });

  const handleRecordClick = (record: CashPay) => {
    setSelectedRecord(record);
    setDetailsOpen(true);
  };

  const getStatusBadgeVariant = (status: string | null) => {
    switch (status) {
      case "completed":
        return "default";
      case "collected":
        return "secondary";
      case "pending_to_billing":
        return "destructive";
      default:
        return "outline";
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Billing - Cash Pay Patients</h1>
          <p className="text-muted-foreground">Manage monthly patient billing and payments</p>
        </div>
        <div className="flex gap-2">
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
            Update Allowances
          </Button>
          <Button
            onClick={() => syncMutation.mutate()}
            disabled={syncMutation.isPending}
            data-testid="button-sync-billing"
          >
            {syncMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            <RefreshCw className="w-4 h-4 mr-2" />
            Sync from Snowflake
          </Button>
        </div>
      </div>

      {/* Month Selector */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <Label htmlFor="month-select">Select Month:</Label>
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
            <div className="text-sm text-muted-foreground">
              Showing {records.length} patient{records.length !== 1 ? "s" : ""}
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
            No billing records found for {format(new Date(selectedMonth + "-01"), "MMMM yyyy")}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b bg-muted/50">
                  <tr>
                    <th className="text-left p-4 font-medium">Date</th>
                    <th className="text-left p-4 font-medium">Patient</th>
                    <th className="text-left p-4 font-medium">Insurance</th>
                    <th className="text-right p-4 font-medium">Copay</th>
                    <th className="text-right p-4 font-medium">Deductible</th>
                    <th className="text-right p-4 font-medium">Coinsurance</th>
                    <th className="text-right p-4 font-medium">Allowance</th>
                    <th className="text-right p-4 font-medium">Balance</th>
                    <th className="text-center p-4 font-medium">Status</th>
                    <th className="text-center p-4 font-medium">Initials</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((record) => {
                    const balance = parseFloat(record.balance || "0");
                    const hasBalance = balance > 0;

                    return (
                      <tr
                        key={record.id}
                        onClick={() => handleRecordClick(record)}
                        className="border-b hover-elevate cursor-pointer"
                        data-testid={`row-patient-${record.id}`}
                      >
                        <td className="p-4 text-sm">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-muted-foreground" />
                            {format(new Date(record.appointmentDate), "MMM dd")}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="font-medium">
                            {record.patientFirstName} {record.patientLastName}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            ID: {record.patientId}
                          </div>
                        </td>
                        <td className="p-4 text-sm">{record.insurance}</td>
                        <td className="p-4 text-right text-sm">
                          ${parseFloat(record.copay || "0").toFixed(2)}
                        </td>
                        <td className="p-4 text-right text-sm">
                          ${parseFloat(record.deductible || "0").toFixed(2)}
                        </td>
                        <td className="p-4 text-right text-sm">
                          ${parseFloat(record.coinsurance || "0").toFixed(2)}
                        </td>
                        <td className="p-4 text-right text-sm text-green-600">
                          ${parseFloat(record.allowance || "0").toFixed(2)}
                        </td>
                        <td className="p-4 text-right font-medium">
                          <span className={hasBalance ? "text-red-600" : "text-green-600"}>
                            ${balance.toFixed(2)}
                          </span>
                        </td>
                        <td className="p-4 text-center">
                          <Badge variant={getStatusBadgeVariant(record.status)}>
                            {record.status || "pending"}
                          </Badge>
                        </td>
                        <td className="p-4 text-center text-sm font-medium">
                          {record.initials || "-"}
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
    </div>
  );
}
