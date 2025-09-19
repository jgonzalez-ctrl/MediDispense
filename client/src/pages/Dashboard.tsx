import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import OrderCard from "@/components/OrderCard";
import SearchBar, { SearchFilters } from "@/components/SearchBar";
import BarcodeScanner from "@/components/BarcodeScanner";
import OrderDetailsModal from "@/components/OrderDetailsModal";
import { 
  Package, 
  FileText, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  Scan,
  RefreshCw,
  Database
} from "lucide-react";
import type { Order } from "@shared/schema";

export default function Dashboard() {
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scanningOrderId, setScanningOrderId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeFilters, setActiveFilters] = useState<SearchFilters>({});

  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Fetch all orders from API
  const { data: orders = [], isLoading, error, refetch } = useQuery<Order[]>({
    queryKey: ['/api/orders'],
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  // Mutation for updating order status
  const updateOrderMutation = useMutation({
    mutationFn: async ({ orderId, status }: { orderId: string; status: string }) => {
      const response = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error('Failed to update order status');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
      toast({ title: "Estado actualizado", description: "El estado de la orden se ha actualizado correctamente." });
    },
    onError: (error) => {
      toast({ 
        title: "Error", 
        description: "No se pudo actualizar el estado de la orden.", 
        variant: "destructive" 
      });
    },
  });

  // Mutation for processing scans
  const scanMutation = useMutation({
    mutationFn: async ({ orderId, scannedNdc }: { orderId: string; scannedNdc: string }) => {
      const response = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, scannedNdc }),
      });
      if (!response.ok) throw new Error('Failed to process scan');
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
      if (data.valid) {
        toast({ title: "Escaneo exitoso", description: data.message });
      } else {
        toast({ 
          title: "Código NDC incorrecto", 
          description: data.message, 
          variant: "destructive" 
        });
      }
    },
    onError: () => {
      toast({ 
        title: "Error de escaneo", 
        description: "No se pudo procesar el código escaneado.", 
        variant: "destructive" 
      });
    },
  });

  // Mutation for external orders sync
  const syncExternalMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/sync/external', { method: 'POST' });
      if (!response.ok) throw new Error('Failed to sync external orders');
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
      toast({ 
        title: "Sincronización completada", 
        description: `Se sincronizaron ${data.totalExternal} órdenes externas desde Snowflake.` 
      });
    },
    onError: () => {
      toast({ 
        title: "Error de sincronización", 
        description: "No se pudo sincronizar con Snowflake.", 
        variant: "destructive" 
      });
    },
  });


  // Filter orders based on search and filters
  useEffect(() => {
    let filtered = [...orders];

    // Apply search query
    if (searchQuery) {
      filtered = filtered.filter(order => 
        order.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.ndc.includes(searchQuery) ||
        order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.vaccineName.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply filters
    if (activeFilters.status) {
      filtered = filtered.filter(order => order.status === activeFilters.status);
    }

    if (activeFilters.vaccineName) {
      filtered = filtered.filter(order => 
        order.vaccineName.toLowerCase().includes(activeFilters.vaccineName!.toLowerCase())
      );
    }

    setFilteredOrders(filtered);
  }, [orders, searchQuery, activeFilters]);

  const handleSearch = (query: string) => {
    console.log('Dashboard search:', query);
    setSearchQuery(query);
  };

  const handleFilterChange = (filters: SearchFilters) => {
    console.log('Dashboard filters:', filters);
    setActiveFilters(filters);
  };

  const handleScan = (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (order) {
      setScanningOrderId(orderId);
      setIsScannerOpen(true);
    }
  };

  const handleScanSuccess = (ndc: string) => {
    console.log('Scan successful:', ndc, 'for order:', scanningOrderId);
    scanMutation.mutate({ orderId: scanningOrderId, scannedNdc: ndc });
    setIsScannerOpen(false);
    setScanningOrderId('');
  };

  const handlePrepare = (orderId: string) => {
    console.log('Prepare order:', orderId);
    updateOrderMutation.mutate({ orderId, status: 'prepared' });
  };

  const handleViewDetails = (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (order) {
      setSelectedOrder(order);
      setIsDetailsModalOpen(true);
    }
  };


  // Calculate stats from current orders
  const stats = {
    totalOrders: orders.length,
    pendingOrders: orders.filter(o => o.status === 'pending').length,
    preparedToday: orders.filter(o => 
      o.status === 'prepared' && 
      new Date(o.orderDate).toDateString() === new Date().toDateString()
    ).length,
    lowStock: 0, // TODO: Connect to inventory system
  };

  const statsCards = [
    {
      title: "Total de Órdenes",
      value: stats.totalOrders,
      icon: FileText,
      color: "text-blue-600",
      bgColor: "bg-blue-100 dark:bg-blue-900/20"
    },
    {
      title: "Órdenes Pendientes",
      value: stats.pendingOrders,
      icon: Clock,
      color: "text-amber-600",
      bgColor: "bg-amber-100 dark:bg-amber-900/20"
    },
    {
      title: "Preparadas Hoy",
      value: stats.preparedToday,
      icon: CheckCircle,
      color: "text-green-600",
      bgColor: "bg-green-100 dark:bg-green-900/20"
    },
    {
      title: "Stock Bajo",
      value: stats.lowStock,
      icon: AlertTriangle,
      color: "text-red-600",
      bgColor: "bg-red-100 dark:bg-red-900/20"
    },
  ];

  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full" data-testid="page-dashboard">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard de Farmacia</h1>
          <p className="text-muted-foreground">
            Gestión híbrida: órdenes locales + externas desde Snowflake
          </p>
        </div>
        <div className="flex gap-2">
          <Button 
            onClick={() => syncExternalMutation.mutate()}
            variant="outline"
            disabled={syncExternalMutation.isPending}
            className="flex items-center gap-2"
            data-testid="button-sync-external"
          >
            {syncExternalMutation.isPending ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <Database className="h-4 w-4" />
            )}
            Sincronizar Snowflake
          </Button>
          <Button 
            onClick={() => setIsScannerOpen(true)}
            className="flex items-center gap-2"
            data-testid="button-quick-scan"
          >
            <Scan className="h-4 w-4" />
            Escaneo Rápido
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((stat, index) => (
          <Card key={index} className="hover-elevate" data-testid={`card-stat-${index}`}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <div className={`p-2 rounded-md ${stat.bgColor}`}>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid={`stat-value-${index}`}>
                {stat.value}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Órdenes de Vacunas
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <SearchBar
            onSearch={handleSearch}
            onFilterChange={handleFilterChange}
            placeholder="Buscar por paciente, NDC, ID de orden o tipo de vacuna..."
          />

          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground" data-testid="text-order-count">
              Mostrando {filteredOrders.length} de {orders.length} órdenes
            </p>
            <div className="flex gap-2">
              <Badge variant="secondary">
                Pendientes: {filteredOrders.filter(o => o.status === 'pending').length}
              </Badge>
              <Badge variant="secondary">
                Preparadas: {filteredOrders.filter(o => o.status === 'prepared').length}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Orders Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredOrders.map((order) => (
          <OrderCard
            key={order.id}
            order={order}
            onScan={handleScan}
            onPrepare={handlePrepare}
            onViewDetails={handleViewDetails}
          />
        ))}
      </div>

      {filteredOrders.length === 0 && (
        <Card className="p-12 text-center">
          <div className="flex flex-col items-center gap-4">
            <Package className="h-12 w-12 text-muted-foreground" />
            <div>
              <h3 className="text-lg font-semibold">No se encontraron órdenes</h3>
              <p className="text-muted-foreground">
                No hay órdenes que coincidan con los criterios de búsqueda actuales.
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Modals */}
      <BarcodeScanner
        isOpen={isScannerOpen}
        onClose={() => {
          setIsScannerOpen(false);
          setScanningOrderId('');
        }}
        onScanSuccess={handleScanSuccess}
        expectedNdc={scanningOrderId ? orders.find(o => o.id === scanningOrderId)?.ndc : undefined}
        orderId={scanningOrderId}
      />

      <OrderDetailsModal
        order={selectedOrder}
        isOpen={isDetailsModalOpen}
        onClose={() => {
          setIsDetailsModalOpen(false);
          setSelectedOrder(null);
        }}
        onScan={handleScan}
        onPrepare={handlePrepare}
      />
    </div>
  );
}