import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  TrendingUp,
  Users
} from "lucide-react";
import type { Order } from "@shared/schema";

// TODO: remove mock functionality - replace with real data from Snowflake
const mockOrders: Order[] = [
  {
    id: 'ord-001',
    patientName: 'María González',
    patientId: 'PAT-12345',
    vaccineName: 'COVID-19 Vaccine (Pfizer-BioNTech)',
    ndc: '59267-1000-02',
    quantity: 1,
    refillsRemaining: 2,
    status: 'pending',
    prescriber: 'Dr. Carlos Rodríguez',
    orderDate: new Date('2024-01-15T10:30:00Z'),
    dueDate: new Date('2024-01-20T17:00:00Z'),
    notes: 'Paciente con alergia a componentes de huevo.'
  },
  {
    id: 'ord-002',
    patientName: 'Juan Pérez',
    patientId: 'PAT-67890',
    vaccineName: 'Influenza Vaccine',
    ndc: '49281-0400-10',
    quantity: 1,
    refillsRemaining: 0,
    status: 'scanning',
    prescriber: 'Dr. Ana López',
    orderDate: new Date('2024-01-14T14:15:00Z'),
    dueDate: new Date('2024-01-19T16:00:00Z'),
    notes: null
  },
  {
    id: 'ord-003',
    patientName: 'Carmen Ruiz',
    patientId: 'PAT-11223',
    vaccineName: 'Hepatitis B Vaccine',
    ndc: '58160-0820-52',
    quantity: 1,
    refillsRemaining: 1,
    status: 'prepared',
    prescriber: 'Dr. Miguel Santos',
    orderDate: new Date('2024-01-13T09:45:00Z'),
    dueDate: new Date('2024-01-18T12:00:00Z'),
    notes: null
  },
];

const mockStats = {
  totalOrders: 48,
  pendingOrders: 12,
  preparedToday: 8,
  lowStock: 3,
};

export default function Dashboard() {
  const [orders, setOrders] = useState<Order[]>(mockOrders);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>(mockOrders);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scanningOrderId, setScanningOrderId] = useState<string>('');

  const handleSearch = (query: string) => {
    console.log('Dashboard search:', query);
    if (!query) {
      setFilteredOrders(orders);
      return;
    }

    const filtered = orders.filter(order => 
      order.patientName.toLowerCase().includes(query.toLowerCase()) ||
      order.ndc.includes(query) ||
      order.id.toLowerCase().includes(query.toLowerCase()) ||
      order.vaccineName.toLowerCase().includes(query.toLowerCase())
    );
    setFilteredOrders(filtered);
  };

  const handleFilterChange = (filters: SearchFilters) => {
    console.log('Dashboard filters:', filters);
    let filtered = [...orders];

    if (filters.status) {
      filtered = filtered.filter(order => order.status === filters.status);
    }

    if (filters.vaccineName) {
      filtered = filtered.filter(order => 
        order.vaccineName.toLowerCase().includes(filters.vaccineName!.toLowerCase())
      );
    }

    setFilteredOrders(filtered);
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
    
    setOrders(prev => prev.map(order => 
      order.id === scanningOrderId 
        ? { ...order, status: 'scanning' }
        : order
    ));
    
    setFilteredOrders(prev => prev.map(order => 
      order.id === scanningOrderId 
        ? { ...order, status: 'scanning' }
        : order
    ));
    
    setIsScannerOpen(false);
    setScanningOrderId('');
  };

  const handlePrepare = (orderId: string) => {
    console.log('Prepare order:', orderId);
    
    setOrders(prev => prev.map(order => 
      order.id === orderId 
        ? { ...order, status: 'prepared' }
        : order
    ));
    
    setFilteredOrders(prev => prev.map(order => 
      order.id === orderId 
        ? { ...order, status: 'prepared' }
        : order
    ));
  };

  const handleViewDetails = (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (order) {
      setSelectedOrder(order);
      setIsDetailsModalOpen(true);
    }
  };

  const statsCards = [
    {
      title: "Total de Órdenes",
      value: mockStats.totalOrders,
      icon: FileText,
      color: "text-blue-600",
      bgColor: "bg-blue-100 dark:bg-blue-900/20"
    },
    {
      title: "Órdenes Pendientes",
      value: mockStats.pendingOrders,
      icon: Clock,
      color: "text-amber-600",
      bgColor: "bg-amber-100 dark:bg-amber-900/20"
    },
    {
      title: "Preparadas Hoy",
      value: mockStats.preparedToday,
      icon: CheckCircle,
      color: "text-green-600",
      bgColor: "bg-green-100 dark:bg-green-900/20"
    },
    {
      title: "Stock Bajo",
      value: mockStats.lowStock,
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
            Gestión de dispensación de vacunas y control de inventario
          </p>
        </div>
        <Button 
          onClick={() => setIsScannerOpen(true)}
          className="flex items-center gap-2"
          data-testid="button-quick-scan"
        >
          <Scan className="h-4 w-4" />
          Escaneo Rápido
        </Button>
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
                Intenta ajustar los filtros de búsqueda o verificar la conexión con Snowflake.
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