import { useState, useEffect, useCallback, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import {
  Package, FileText, Clock, CheckCircle, AlertTriangle,
  Scan, RefreshCw, Database
} from "lucide-react";
import BarcodeScanner from "@/components/BarcodeScanner";
import OrderDetailsModal from "@/components/OrderDetailsModal";
// import SearchBar, { SearchFilters } from "@/components/SearchBar"; // Temporarily disabled to test infinite loop
interface SearchFilters {
  status?: string;
  dateRange?: string;
  vaccineName?: string;
}

import type { ApiOrder } from "@/api";
import { fetchOrders, scanNDC, dispense, syncSnowflake, fetchNdcStatistics, ORDER_STATUS } from "@/api";

type Status = ApiOrder['status'];

export default function Dashboard() {
  const [selectedOrder, setSelectedOrder] = useState<ApiOrder | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scanningOrderId, setScanningOrderId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeFilters, setActiveFilters] = useState<SearchFilters>({});

  const queryClient = useQueryClient();
  const { toast } = useToast();

  // ---------- DATA ----------
  const { data: orders = [], isLoading, error } = useQuery<ApiOrder[]>({
    queryKey: ['orders', activeFilters.status as Status | undefined],
    // si pones un filtro de estado, la query pide /orders?status=...
    queryFn: () => fetchOrders(activeFilters.status as Status | undefined),
    refetchInterval: 60000, // Reduced frequency to prevent excessive re-renders
  });

  const { data: ndcStats } = useQuery({
    queryKey: ['ndc-statistics'],
    queryFn: fetchNdcStatistics,
    refetchInterval: 300000, // Refresh every 5 minutes
  });

  // ---------- MUTATIONS ----------
  const scanMutation = useMutation({
    mutationFn: (vars: { id: string; ndc: string }) => scanNDC(vars.id, vars.ndc),
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      toast({ title: "NDC registrado", description: "Orden actualizada exitosamente." });
    },
    onError: (e: any) => {
      toast({ title: "Error al escanear NDC", description: e.message, variant: "destructive" });
    },
  });

  const dispenseMutation = useMutation({
    mutationFn: (vars: { id: string; ndc: string }) => dispense(vars.id, vars.ndc),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      toast({ title: "Dispensado", description: `La orden fue marcada como ${ORDER_STATUS.DISPENSED}.` });
    },
    onError: (e: any) => {
      toast({ title: "Error al dispensar", description: e.message, variant: "destructive" });
    },
  });

  const syncMutation = useMutation({
    mutationFn: () => syncSnowflake(),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['medications'] });
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      toast({ 
        title: "Sincronización completada", 
        description: `Órdenes: ${res.synced}, Medicamentos: ${res.medicationsCreated}, Inventarios: ${res.inventoryItemsCreated}` 
      });
    },
    onError: (e: any) => {
      toast({ title: "Error de sincronización", description: e.message ?? "No se pudo sincronizar", variant: "destructive" });
    },
  });

  // ---------- FILTERING ----------
  const filteredOrders = useMemo(() => {
    const q = (searchQuery || "").toLowerCase();
    return (orders || []).filter(o => {
      if (!q) return true;
      return (
        (o.vaccineName || "").toLowerCase().includes(q) ||
        (o.ndc || "").toLowerCase().includes(q)
      );
    });
  }, [orders, searchQuery]);

  // ---------- HANDLERS ----------
  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  const handleFilterChange = useCallback((filters: SearchFilters) => {
    setActiveFilters(filters);
  }, []);

  const handleScan = (orderId: string) => {
    setScanningOrderId(orderId);
    setIsScannerOpen(true);
  };

  const handleScanSuccess = (ndc: string) => {
    if (scanningOrderId == null) return;
    scanMutation.mutate({ id: scanningOrderId, ndc });
    setIsScannerOpen(false);
    setScanningOrderId(null);
  };

  const handleDispense = (order: ApiOrder) => {
    const ndc = order.ndc || prompt("NDC para dispensar:") || "";
    if (!ndc) return;
    dispenseMutation.mutate({ id: order.id, ndc });
  };

  const handleViewDetails = (order: ApiOrder) => {
    setSelectedOrder(order);
    setIsDetailsModalOpen(true);
  };

  // ---------- STATS ----------
  const stats = {
    totalOrders: orders.length,
    pending: orders.filter(o => o.status === ORDER_STATUS.PENDING).length,
    inProcess: orders.filter(o => o.status === ORDER_STATUS.IN_PROCESS).length,
    dispensed: orders.filter(o => o.status === ORDER_STATUS.DISPENSED).length,
    preparedToday: orders.filter(o =>
      o.status === ORDER_STATUS.IN_PROCESS &&
      new Date(o.orderDate).toDateString() === new Date().toDateString()
    ).length,
  };

  const StatCard = ({ title, value, icon: Icon, color, bgColor, subtitle, ...props }:
    { title: string; value: number | string; icon: any; color: string; bgColor: string; subtitle?: string; } & React.HTMLAttributes<HTMLDivElement>) => (
    <Card className="hover-elevate" {...props}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className={`p-2 rounded-md ${bgColor}`}>
          <Icon className={`h-4 w-4 ${color}`} />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {subtitle && <div className="text-xs text-muted-foreground mt-1">{subtitle}</div>}
      </CardContent>
    </Card>
  );

  // ---------- UI ----------
  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full" data-testid="page-dashboard">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard de Farmacia</h1>
          <p className="text-muted-foreground">
            Gestión local + sincronización desde Snowflake
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => syncMutation.mutate()}
            variant="outline"
            disabled={syncMutation.isPending}
            className="flex items-center gap-2"
          >
            {syncMutation.isPending ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Database className="h-4 w-4" />}
            Sincronizar
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <StatCard title="Total de Órdenes" value={stats.totalOrders} icon={FileText} color="text-blue-600" bgColor="bg-blue-100 dark:bg-blue-900/20" />
        <StatCard title="Pendientes" value={stats.pending} icon={Clock} color="text-amber-600" bgColor="bg-amber-100 dark:bg-amber-900/20" />
        <StatCard title="En Proceso" value={stats.inProcess} icon={Package} color="text-cyan-600" bgColor="bg-cyan-100 dark:bg-cyan-900/20" />
        <StatCard title="Dispensadas" value={stats.dispensed} icon={CheckCircle} color="text-green-600" bgColor="bg-green-100 dark:bg-green-900/20" />
        <StatCard 
          title="NDC Asignados" 
          value={ndcStats ? `${ndcStats.medicationsWithNdc}/${ndcStats.totalMedications}` : "0/0"}
          subtitle={ndcStats ? `${ndcStats.percentageAssigned}% asignados` : "0% asignados"}
          icon={Database}
          color="text-purple-600" 
          bgColor="bg-purple-100 dark:bg-purple-900/20"
          data-testid="stat-ndc-assigned"
        />
      </div>

      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Órdenes
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* SearchBar temporarily disabled to test infinite loop issue */}
          <div className="p-4 border rounded-md bg-muted">
            <p>SearchBar temporarily disabled for debugging infinite loop issue</p>
            <p>Search Query: {searchQuery}</p>
            <p>Active Filters: {JSON.stringify(activeFilters)}</p>
          </div>
          {/* <SearchBar
            onSearch={handleSearch}
            onFilterChange={handleFilterChange}
            placeholder="Buscar por Paciente, NDC, o Medicación..."
          /> */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Mostrando {filteredOrders.length} de {orders.length} órdenes
            </p>
            <div className="flex gap-2">
              <Badge variant="secondary">PENDING: {filteredOrders.filter(o => o.status === ORDER_STATUS.PENDING).length}</Badge>
              <Badge variant="secondary">IN_PROCESS: {filteredOrders.filter(o => o.status === ORDER_STATUS.IN_PROCESS).length}</Badge>
              <Badge variant="secondary">DISPENSED: {filteredOrders.filter(o => o.status === ORDER_STATUS.DISPENSED).length}</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* LISTA (Tabla) */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full border-separate border-spacing-0">
              <thead className="sticky top-0 bg-background">
                <tr className="border-b">
                  <th className="text-left p-3">ID Paciente</th>
                  <th className="text-left p-3">Medicación</th>
                  <th className="text-left p-3">Refills</th>
                  <th className="text-left p-3">Creada</th>
                  <th className="text-left p-3">Prescriber</th>
                  <th className="text-left p-3">NDC</th>
                  <th className="text-left p-3">Estado</th>
                  <th className="text-left p-3">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((o) => (
                  <tr key={o.id} className="border-b">
                    <td className="p-3 font-mono text-sm">{o.patientId}</td>
                    <td className="p-3">{o.vaccineName}</td>
                    <td className="p-3">
                      <Badge variant="outline">{o.refills || 0}</Badge>
                    </td>
                    <td className="p-3">{new Date(o.orderDate).toLocaleString()}</td>
                    <td className="p-3">{o.prescriber || ''}</td>
                    <td className="p-3">{o.ndc || '—'}</td>
                    <td className="p-3">
                      <Badge variant="secondary">{o.status}</Badge>
                    </td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        <Button variant="secondary" size="sm" onClick={() => handleScan(o.id)}>
                          <Scan className="h-4 w-4 mr-1" /> Scan NDC
                        </Button>
                        <Button variant="default" size="sm" onClick={() => handleDispense(o)}>
                          Dispensar
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleViewDetails(o)}>
                          Detalles
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan={8} className="p-8 text-center">
                      <div className="flex flex-col items-center gap-4">
                        <Package className="h-12 w-12 text-muted-foreground" />
                        <div>
                          <h3 className="text-lg font-semibold">No se encontraron órdenes</h3>
                          <p className="text-muted-foreground">
                            Ajusta filtros o sincroniza con Snowflake.
                          </p>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Modals */}
      <BarcodeScanner
        isOpen={isScannerOpen}
        onClose={() => { setIsScannerOpen(false); setScanningOrderId(null); }}
        onScanSuccess={handleScanSuccess}
        expectedNdc={scanningOrderId ? orders.find(o => o.id === scanningOrderId)?.ndc ?? undefined : undefined}
        orderId={scanningOrderId?.toString() || ''}
      />

      <OrderDetailsModal
        order={selectedOrder as any}
        isOpen={isDetailsModalOpen}
        onClose={() => { setIsDetailsModalOpen(false); setSelectedOrder(null); }}
        onScan={(id: string) => handleScan(id)}
        // Si tu modal permite marcar “preparada”, podrías mapearlo a IN_PROCESS cuando tenga NDC.
      />
    </div>
  );
}
