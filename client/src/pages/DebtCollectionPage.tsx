import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { TrendingDown, TrendingUp, AlertTriangle, Loader2, CreditCard, Undo2 } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { CashPay } from "@shared/schema";

type FlagType = "refunds" | "collections" | "missing";
type ActionType = "collect" | "refund" | "assign_claim";

export default function DebtCollectionPage() {
  const [activeTab, setActiveTab] = useState<FlagType>("collections");
  const [selectedRecord, setSelectedRecord] = useState<CashPay | null>(null);
  const [actionModalOpen, setActionModalOpen] = useState(false);
  const [actionType, setActionType] = useState<ActionType>("collect");
  const [claimNumber, setClaimNumber] = useState("");
  const [note, setNote] = useState("");
  const { toast } = useToast();

  const { data: records, isLoading } = useQuery<CashPay[]>({
    queryKey: ["/api/billing/cash-pay"],
  });

  const refundsData = records?.filter(r => r.needsRefund) || [];
  const collectionsData = records?.filter(r => r.needsCollection) || [];
  const missingClaimData = records?.filter(r => r.missingClaim) || [];

  const paymentMutation = useMutation({
    mutationFn: async ({ recordId, amount }: { recordId: string; amount: string }) => {
      return await apiRequest("POST", `/api/billing/cash-pay/${recordId}/payment`, {
        amount,
        paymentType: 'cash',
        description: `Collection for patient ${selectedRecord?.patientId}`,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/billing/cash-pay"] });
      toast({
        title: "Success",
        description: "Payment collected successfully",
      });
      setActionModalOpen(false);
      setSelectedRecord(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to process payment",
        variant: "destructive",
      });
    },
  });

  const refundMutation = useMutation({
    mutationFn: async ({ recordId, amount, reason }: { recordId: string; amount: string; reason?: string }) => {
      return await apiRequest("POST", `/api/billing/cash-pay/${recordId}/refund`, {
        amount,
        reason,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/billing/cash-pay"] });
      toast({
        title: "Success",
        description: "Refund processed successfully",
      });
      setActionModalOpen(false);
      setSelectedRecord(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to process refund",
        variant: "destructive",
      });
    },
  });

  const updateClaimMutation = useMutation({
    mutationFn: async ({ recordId, claimNumber }: { recordId: string; claimNumber: string }) => {
      return await apiRequest("PUT", `/api/billing/cash-pay/${recordId}`, {
        claimNumber,
        note,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/billing/cash-pay"] });
      toast({
        title: "Success",
        description: "Claim number assigned successfully",
      });
      setActionModalOpen(false);
      setSelectedRecord(null);
      setClaimNumber("");
      setNote("");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update claim",
        variant: "destructive",
      });
    },
  });

  const handleOpenAction = (record: CashPay, action: ActionType) => {
    setSelectedRecord(record);
    setActionType(action);
    setActionModalOpen(true);
  };

  const handleProcessAction = () => {
    if (!selectedRecord) return;

    if (actionType === "collect") {
      const difference = Math.abs(parseFloat(selectedRecord.amountDifference || "0"));
      if (difference <= 0) {
        toast({
          title: "Error",
          description: "No amount to collect",
          variant: "destructive",
        });
        return;
      }
      paymentMutation.mutate({ 
        recordId: selectedRecord.id, 
        amount: difference.toFixed(2) 
      });
    } else if (actionType === "refund") {
      if (!selectedRecord.cloverChargeId) {
        toast({
          title: "Error",
          description: "No payment found to refund. This record has not been processed through Clover.",
          variant: "destructive",
        });
        return;
      }
      const difference = Math.abs(parseFloat(selectedRecord.amountDifference || "0"));
      if (difference <= 0) {
        toast({
          title: "Error",
          description: "No amount to refund",
          variant: "destructive",
        });
        return;
      }
      refundMutation.mutate({ 
        recordId: selectedRecord.id, 
        amount: difference.toFixed(2),
        reason: note || undefined,
      });
    } else if (actionType === "assign_claim") {
      if (!claimNumber.trim()) {
        toast({
          title: "Error",
          description: "Please enter a claim number",
          variant: "destructive",
        });
        return;
      }
      updateClaimMutation.mutate({ 
        recordId: selectedRecord.id, 
        claimNumber: claimNumber.trim(),
      });
    }
  };

  const formatCurrency = (value: string | null | undefined) => {
    if (!value) return "$0.00";
    return `$${parseFloat(value).toFixed(2)}`;
  };

  const getCollectedAmount = (record: CashPay) => {
    const copay = parseFloat(record.copay || "0");
    const deductible = parseFloat(record.deductible || "0");
    const coinsurance = parseFloat(record.coinsurance || "0");
    return copay + deductible + coinsurance;
  };

  const renderTable = (data: CashPay[], type: FlagType) => {
    return (
      <ScrollArea className="h-[calc(100vh-550px)]">
        <div className="pr-4">
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Cargando...</div>
          ) : data.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No hay registros en esta categoría
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
            <thead>
              <tr className="border-b">
                <th className="text-left p-3 font-medium">Paciente</th>
                <th className="text-left p-3 font-medium">Fecha</th>
                <th className="text-left p-3 font-medium">Tipo</th>
                <th className="text-left p-3 font-medium">Provider</th>
                {type !== "missing" && (
                  <>
                    <th className="text-right p-3 font-medium">Cobrado</th>
                    <th className="text-right p-3 font-medium">Claim Amount</th>
                    <th className="text-right p-3 font-medium">Diferencia</th>
                  </>
                )}
                {type === "missing" && (
                  <>
                    <th className="text-right p-3 font-medium">Cobrado</th>
                    <th className="text-left p-3 font-medium">Estado</th>
                  </>
                )}
                <th className="text-center p-3 font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {data.map((record) => {
              const collected = getCollectedAmount(record);
              const claimAmount = parseFloat(record.amount || "0");
              const difference = record.amountDifference ? parseFloat(record.amountDifference) : 0;

              return (
                <tr key={record.id} className="border-b hover-elevate">
                  <td className="p-3">
                    <div className="font-medium">{record.patientFirstName} {record.patientLastName}</div>
                    <div className="text-sm text-muted-foreground">ID: {record.patientId}</div>
                  </td>
                  <td className="p-3">
                    {record.appointmentDate 
                      ? format(new Date(record.appointmentDate), "MM/dd/yyyy")
                      : "-"}
                  </td>
                  <td className="p-3">
                    <div className="text-sm">{record.appointmentType}</div>
                  </td>
                  <td className="p-3">{record.provider}</td>
                  {type !== "missing" && (
                    <>
                      <td className="p-3 text-right font-medium">
                        {formatCurrency(collected.toFixed(2))}
                      </td>
                      <td className="p-3 text-right font-medium">
                        {formatCurrency(record.amount)}
                      </td>
                      <td className="p-3 text-right">
                        <span className={difference > 0 ? "text-red-600 font-medium" : "text-yellow-600 font-medium"}>
                          {difference > 0 ? "+" : ""}{formatCurrency(difference.toFixed(2))}
                        </span>
                      </td>
                    </>
                  )}
                  {type === "missing" && (
                    <>
                      <td className="p-3 text-right font-medium">
                        {formatCurrency(collected.toFixed(2))}
                      </td>
                      <td className="p-3">
                        <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">
                          <AlertTriangle className="w-3 h-3 mr-1" />
                          Sin Claim
                        </Badge>
                      </td>
                    </>
                  )}
                  <td className="p-3 text-center">
                    {type === "refunds" && (
                      <Button 
                        size="sm" 
                        variant="destructive"
                        onClick={() => handleOpenAction(record, "refund")}
                        data-testid={`button-refund-${record.id}`}
                      >
                        Procesar Devolución
                      </Button>
                    )}
                    {type === "collections" && (
                      <Button 
                        size="sm" 
                        variant="default"
                        onClick={() => handleOpenAction(record, "collect")}
                        data-testid={`button-collect-${record.id}`}
                      >
                        Cobrar Faltante
                      </Button>
                    )}
                    {type === "missing" && (
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleOpenAction(record, "assign_claim")}
                        data-testid={`button-assign-claim-${record.id}`}
                      >
                        Asignar Claim
                      </Button>
                    )}
                  </td>
                </tr>
              );
            })}
              </tbody>
            </table>
            </div>
          )}
        </div>
      </ScrollArea>
    );
  };

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Deudas y Cobros</h1>
        <p className="text-muted-foreground">
          Gestión de devoluciones, cobros pendientes y claims faltantes
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Devoluciones Pendientes
            </CardTitle>
            <TrendingDown className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{refundsData.length}</div>
            <p className="text-xs text-muted-foreground">
              Cobrado mayor al claim
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Cobros Pendientes
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{collectionsData.length}</div>
            <p className="text-xs text-muted-foreground">
              Cobrado menor al claim
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Claims Faltantes
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{missingClaimData.length}</div>
            <p className="text-xs text-muted-foreground">
              Sin número de claim
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as FlagType)}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="collections" data-testid="tab-collections">
                <TrendingUp className="w-4 h-4 mr-2" />
                Cobros ({collectionsData.length})
              </TabsTrigger>
              <TabsTrigger value="refunds" data-testid="tab-refunds">
                <TrendingDown className="w-4 h-4 mr-2" />
                Devoluciones ({refundsData.length})
              </TabsTrigger>
              <TabsTrigger value="missing" data-testid="tab-missing">
                <AlertTriangle className="w-4 h-4 mr-2" />
                Sin Claim ({missingClaimData.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="collections" className="mt-4">
              {renderTable(collectionsData, "collections")}
            </TabsContent>

            <TabsContent value="refunds" className="mt-4">
              {renderTable(refundsData, "refunds")}
            </TabsContent>

            <TabsContent value="missing" className="mt-4">
              {renderTable(missingClaimData, "missing")}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Action Modal */}
      <Dialog open={actionModalOpen} onOpenChange={setActionModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {actionType === "collect" && "Cobrar Faltante"}
              {actionType === "refund" && "Procesar Devolución"}
              {actionType === "assign_claim" && "Asignar Claim"}
            </DialogTitle>
          </DialogHeader>

          {selectedRecord && (
            <div className="space-y-4">
              <div className="border rounded-md p-4 bg-muted/30">
                <div className="text-sm font-medium mb-2">Información del Paciente</div>
                <div className="space-y-1 text-sm">
                  <div><span className="text-muted-foreground">Nombre:</span> {selectedRecord.patientFirstName} {selectedRecord.patientLastName}</div>
                  <div><span className="text-muted-foreground">ID:</span> {selectedRecord.patientId}</div>
                  <div><span className="text-muted-foreground">Fecha:</span> {selectedRecord.appointmentDate ? format(new Date(selectedRecord.appointmentDate), "MM/dd/yyyy") : "-"}</div>
                  <div><span className="text-muted-foreground">Tipo:</span> {selectedRecord.appointmentType}</div>
                </div>
              </div>

              {(actionType === "collect" || actionType === "refund") && (
                <div className="border rounded-md p-4 bg-muted/30">
                  <div className="text-sm font-medium mb-2">Monto</div>
                  <div className="text-2xl font-bold">
                    ${Math.abs(parseFloat(selectedRecord.amountDifference || "0")).toFixed(2)}
                  </div>
                  {actionType === "collect" && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Este monto será cobrado al paciente
                    </p>
                  )}
                  {actionType === "refund" && (
                    <p className="text-xs text-muted-foreground mt-1">
                      Este monto será devuelto al paciente
                    </p>
                  )}
                </div>
              )}

              {actionType === "assign_claim" && (
                <div>
                  <Label htmlFor="claim-number">Número de Claim</Label>
                  <Input
                    id="claim-number"
                    value={claimNumber}
                    onChange={(e) => setClaimNumber(e.target.value)}
                    placeholder="Ingrese el número de claim"
                    data-testid="input-claim-number"
                  />
                </div>
              )}

              {actionType === "refund" && (
                <div>
                  <Label htmlFor="refund-note">Nota (opcional)</Label>
                  <Textarea
                    id="refund-note"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Razón de la devolución"
                    rows={2}
                    data-testid="input-refund-note"
                  />
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => {
                setActionModalOpen(false);
                setSelectedRecord(null);
                setClaimNumber("");
                setNote("");
              }}
              disabled={paymentMutation.isPending || refundMutation.isPending || updateClaimMutation.isPending}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleProcessAction}
              disabled={paymentMutation.isPending || refundMutation.isPending || updateClaimMutation.isPending}
              variant={actionType === "refund" ? "destructive" : "default"}
              data-testid="button-confirm-action"
            >
              {(paymentMutation.isPending || refundMutation.isPending || updateClaimMutation.isPending) && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              {actionType === "collect" && <><CreditCard className="w-4 h-4 mr-2" />Cobrar</>}
              {actionType === "refund" && <><Undo2 className="w-4 h-4 mr-2" />Devolver</>}
              {actionType === "assign_claim" && "Asignar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
