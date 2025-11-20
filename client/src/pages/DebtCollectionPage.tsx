import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TrendingDown, TrendingUp, AlertTriangle } from "lucide-react";
import { format } from "date-fns";
import type { CashPaySelect } from "@shared/schema";

type FlagType = "refunds" | "collections" | "missing";

export default function DebtCollectionPage() {
  const [activeTab, setActiveTab] = useState<FlagType>("collections");
  const { data: records, isLoading } = useQuery<CashPaySelect[]>({
    queryKey: ["/api/cash-pay"],
  });

  const refundsData = records?.filter(r => r.needsRefund) || [];
  const collectionsData = records?.filter(r => r.needsCollection) || [];
  const missingClaimData = records?.filter(r => r.missingClaim) || [];

  const formatCurrency = (value: string | null | undefined) => {
    if (!value) return "$0.00";
    return `$${parseFloat(value).toFixed(2)}`;
  };

  const getCollectedAmount = (record: CashPaySelect) => {
    const copay = parseFloat(record.copay || "0");
    const deductible = parseFloat(record.deductible || "0");
    const coinsurance = parseFloat(record.coinsurance || "0");
    return copay + deductible + coinsurance;
  };

  const renderTable = (data: CashPaySelect[], type: FlagType) => {
    if (isLoading) {
      return <div className="text-center py-8 text-muted-foreground">Cargando...</div>;
    }

    if (data.length === 0) {
      return (
        <div className="text-center py-8 text-muted-foreground">
          No hay registros en esta categoría
        </div>
      );
    }

    return (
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
                    <div className="font-medium">{record.patientName}</div>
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
                        data-testid={`button-refund-${record.id}`}
                      >
                        Procesar Devolución
                      </Button>
                    )}
                    {type === "collections" && (
                      <Button 
                        size="sm" 
                        variant="default"
                        data-testid={`button-collect-${record.id}`}
                      >
                        Cobrar Faltante
                      </Button>
                    )}
                    {type === "missing" && (
                      <Button 
                        size="sm" 
                        variant="outline"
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
    </div>
  );
}
