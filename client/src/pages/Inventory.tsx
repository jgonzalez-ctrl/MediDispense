import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MedicationsList } from "@/components/MedicationsList";
import { InventoryOverview } from "@/components/InventoryOverview";
import { InventoryMovements } from "@/components/InventoryMovements";
import { AlertTriangle, Package, Pill, TrendingUp } from "lucide-react";

export default function Inventory() {
  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight" data-testid="text-inventory-title">
              Gestión de Inventario
            </h1>
            <p className="text-muted-foreground">
              Administrar medicamentos, niveles de stock y movimientos de inventario
            </p>
          </div>
        </div>

        {/* Quick Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Medicamentos</CardTitle>
              <Pill className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-medications">--</div>
              <p className="text-xs text-muted-foreground">Medicamentos activos</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Stock Total</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-stock">--</div>
              <p className="text-xs text-muted-foreground">Unidades disponibles</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Stock Bajo</CardTitle>
              <AlertTriangle className="h-4 w-4 text-yellow-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-600" data-testid="text-low-stock">--</div>
              <p className="text-xs text-muted-foreground">Medicamentos con stock bajo</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Movimientos Hoy</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-movements-today">--</div>
              <p className="text-xs text-muted-foreground">Entradas y salidas</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="medications" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="medications" data-testid="tab-medications">
              Medicamentos
            </TabsTrigger>
            <TabsTrigger value="inventory" data-testid="tab-inventory">
              Inventario
            </TabsTrigger>
            <TabsTrigger value="movements" data-testid="tab-movements">
              Movimientos
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="medications" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Catálogo de Medicamentos</CardTitle>
                <CardDescription>
                  Administrar información de medicamentos y vacunas
                </CardDescription>
              </CardHeader>
              <CardContent>
                <MedicationsList />
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="inventory" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Niveles de Inventario</CardTitle>
                <CardDescription>
                  Monitorear stock actual y realizar ajustes de inventario
                </CardDescription>
              </CardHeader>
              <CardContent>
                <InventoryOverview />
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="movements" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Historial de Movimientos</CardTitle>
                <CardDescription>
                  Revisar entradas, salidas y ajustes de inventario
                </CardDescription>
              </CardHeader>
              <CardContent>
                <InventoryMovements />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}