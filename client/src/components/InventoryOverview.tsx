import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { refillInventory } from "@/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Package, AlertTriangle, Plus, Edit3, TrendingUp, TrendingDown, RefreshCw } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";

// Stock adjustment form schema
const stockAdjustmentSchema = z.object({
  newStock: z.coerce.number().min(0, "El stock no puede ser negativo"),
  reason: z.string().optional(),
});

// Refill form schema
const refillSchema = z.object({
  quantity: z.coerce.number().min(1, "La cantidad debe ser mayor a 0"),
  reason: z.string().optional(),
});

type StockAdjustmentFormData = z.infer<typeof stockAdjustmentSchema>;
type RefillFormData = z.infer<typeof refillSchema>;

interface Medication {
  id: string;
  name: string;
  ndc: string;
  manufacturer?: string;
  minStockLevel: number;
  maxStockLevel: number;
}

interface Inventory {
  id: string;
  medicationId: string;
  location: string;
  currentStock: number;
  reservedStock: number;
  lotNumber?: string;
  expirationDate?: string;
  lastUpdated: string;
}

interface InventoryWithMedication extends Inventory {
  medication?: Medication;
}

export function InventoryOverview() {
  const [selectedInventory, setSelectedInventory] = useState<InventoryWithMedication | null>(null);
  const [isAdjustDialogOpen, setIsAdjustDialogOpen] = useState(false);
  const [isRefillDialogOpen, setIsRefillDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();

  // Fetch inventory with medication details
  const { data: inventoryData = [], isLoading } = useQuery<InventoryWithMedication[]>({
    queryKey: ["/api/inventory"],
  });

  // Fetch medications for reference
  const { data: medications = [] } = useQuery<Medication[]>({
    queryKey: ["/api/medications"],
  });

  // Stock adjustment mutation
  const adjustStockMutation = useMutation({
    mutationFn: ({ inventoryId, data }: { inventoryId: string; data: StockAdjustmentFormData }) =>
      apiRequest(`/api/inventory/${inventoryId}/stock`, "PATCH", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/inventory"] });
      setIsAdjustDialogOpen(false);
      setSelectedInventory(null);
      adjustForm.reset();
      toast({
        title: "Stock actualizado",
        description: "El nivel de stock ha sido ajustado exitosamente.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo ajustar el stock",
        variant: "destructive",
      });
    },
  });

  // Refill mutation
  const refillMutation = useMutation({
    mutationFn: ({ inventoryId, data }: { inventoryId: string; data: RefillFormData }) =>
      refillInventory(inventoryId, data.quantity, "admin", data.reason),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["/api/inventory"] });
      setIsRefillDialogOpen(false);
      setSelectedInventory(null);
      refillForm.reset();
      toast({
        title: "Refill completado",
        description: response.message,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error en refill",
        description: error.message || "No se pudo completar el refill",
        variant: "destructive",
      });
    },
  });

  // Form setup
  const adjustForm = useForm<StockAdjustmentFormData>({
    resolver: zodResolver(stockAdjustmentSchema),
    defaultValues: {
      newStock: 0,
      reason: "",
    },
  });

  const refillForm = useForm<RefillFormData>({
    resolver: zodResolver(refillSchema),
    defaultValues: {
      quantity: 10,
      reason: "",
    },
  });

  // Enrich inventory data with medication info
  const enrichedInventory = inventoryData.map((inv) => ({
    ...inv,
    medication: medications.find((med) => med.id === inv.medicationId),
  }));

  // Filter inventory based on search
  const filteredInventory = enrichedInventory.filter((inv) =>
    inv.medication?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inv.medication?.ndc.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inv.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Calculate stock status
  const getStockStatus = (inventory: InventoryWithMedication) => {
    if (!inventory.medication) return { status: "unknown", color: "bg-gray-100" };
    
    const { currentStock } = inventory;
    const { minStockLevel, maxStockLevel } = inventory.medication;
    
    if (currentStock <= 0) {
      return { status: "out_of_stock", color: "bg-red-100 text-red-800", label: "Sin Stock" };
    } else if (currentStock <= minStockLevel) {
      return { status: "low_stock", color: "bg-yellow-100 text-yellow-800", label: "Stock Bajo" };
    } else if (currentStock >= maxStockLevel) {
      return { status: "overstock", color: "bg-blue-100 text-blue-800", label: "Sobrestock" };
    } else {
      return { status: "normal", color: "bg-green-100 text-green-800", label: "Normal" };
    }
  };

  const handleAdjustStock = (inventory: InventoryWithMedication) => {
    setSelectedInventory(inventory);
    adjustForm.setValue("newStock", inventory.currentStock);
    setIsAdjustDialogOpen(true);
  };

  const handleRefillStock = (inventory: InventoryWithMedication) => {
    setSelectedInventory(inventory);
    refillForm.setValue("quantity", 10);
    setIsRefillDialogOpen(true);
  };

  const handleAdjustSubmit = (data: StockAdjustmentFormData) => {
    if (selectedInventory) {
      adjustStockMutation.mutate({
        inventoryId: selectedInventory.id,
        data,
      });
    }
  };

  const handleRefillSubmit = (data: RefillFormData) => {
    if (selectedInventory) {
      refillMutation.mutate({
        inventoryId: selectedInventory.id,
        data,
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-center">
          <Package className="h-8 w-8 mx-auto mb-2 text-muted-foreground animate-pulse" />
          <p className="text-muted-foreground">Cargando inventario...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Search Controls */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex-1 max-w-md">
          <Input
            placeholder="Buscar por medicamento, NDC o ubicación..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            data-testid="input-search-inventory"
          />
        </div>
      </div>

      {/* Inventory Table */}
      {filteredInventory.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">No hay inventario</h3>
              <p className="text-muted-foreground">
                {searchTerm
                  ? "No se encontraron elementos de inventario que coincidan con la búsqueda."
                  : "No hay elementos de inventario registrados en el sistema."
                }
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Medicamento</TableHead>
                <TableHead>Ubicación</TableHead>
                <TableHead>Stock Actual</TableHead>
                <TableHead>Stock Reservado</TableHead>
                <TableHead>Rango</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Lote/Vencimiento</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInventory.map((inventory) => {
                const stockStatus = getStockStatus(inventory);
                return (
                  <TableRow key={inventory.id} data-testid={`row-inventory-${inventory.id}`}>
                    <TableCell>
                      <div>
                        <div className="font-medium">
                          {inventory.medication?.name || "Medicamento desconocido"}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          NDC: {inventory.medication?.ndc || "--"}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {inventory.location}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-semibold">
                          {inventory.currentStock}
                        </span>
                        <span className="text-muted-foreground">unidades</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {inventory.reservedStock > 0 ? (
                          <span className="text-orange-600">{inventory.reservedStock} reservadas</span>
                        ) : (
                          <span className="text-muted-foreground">0</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {inventory.medication && (
                        <div className="text-sm">
                          <span className="text-red-600">{inventory.medication.minStockLevel}</span>
                          {" - "}
                          <span className="text-green-600">{inventory.medication.maxStockLevel}</span>
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge className={stockStatus.color}>
                        {stockStatus.label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm space-y-1">
                        {inventory.lotNumber && (
                          <div>Lote: <code className="text-xs">{inventory.lotNumber}</code></div>
                        )}
                        {inventory.expirationDate && (
                          <div className="text-muted-foreground">
                            Vence: {new Date(inventory.expirationDate).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRefillStock(inventory)}
                          data-testid={`button-refill-stock-${inventory.id}`}
                        >
                          <Plus className="h-3 w-3 mr-1" />
                          Refill
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleAdjustStock(inventory)}
                          data-testid={`button-adjust-stock-${inventory.id}`}
                        >
                          <Edit3 className="h-3 w-3 mr-1" />
                          Ajustar
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* Stock Adjustment Dialog */}
      <Dialog open={isAdjustDialogOpen} onOpenChange={setIsAdjustDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ajustar Stock de Inventario</DialogTitle>
            <DialogDescription>
              Modificar el nivel de stock actual para{" "}
              <strong>{selectedInventory?.medication?.name}</strong> en{" "}
              <strong>{selectedInventory?.location}</strong>
            </DialogDescription>
          </DialogHeader>

          <Form {...adjustForm}>
            <form onSubmit={adjustForm.handleSubmit(handleAdjustSubmit)} className="space-y-4">
              {selectedInventory && (
                <div className="bg-muted p-4 rounded-lg space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Stock Actual:</span>
                    <span className="font-medium">{selectedInventory.currentStock} unidades</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Rango Óptimo:</span>
                    <span className="font-medium">
                      {selectedInventory.medication?.minStockLevel} -{" "}
                      {selectedInventory.medication?.maxStockLevel}
                    </span>
                  </div>
                </div>
              )}

              <FormField
                control={adjustForm.control}
                name="newStock"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nuevo Nivel de Stock *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="0"
                        {...field}
                        value={field.value || ''}
                        onChange={(e) => field.onChange(e.target.value === '' ? 0 : Number(e.target.value))}
                        data-testid="input-new-stock"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={adjustForm.control}
                name="reason"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Razón del Ajuste</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Describir el motivo del ajuste de inventario..."
                        {...field}
                        data-testid="textarea-adjustment-reason"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsAdjustDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={adjustStockMutation.isPending}
                  data-testid="button-save-stock-adjustment"
                >
                  {adjustStockMutation.isPending ? "Guardando..." : "Guardar Ajuste"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Refill Dialog */}
      <Dialog open={isRefillDialogOpen} onOpenChange={setIsRefillDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Refill de Inventario</DialogTitle>
            <DialogDescription>
              Agregar stock para{" "}
              <strong>{selectedInventory?.medication?.name}</strong> en{" "}
              <strong>{selectedInventory?.location}</strong>
            </DialogDescription>
          </DialogHeader>

          <Form {...refillForm}>
            <form onSubmit={refillForm.handleSubmit(handleRefillSubmit)} className="space-y-4">
              {selectedInventory && (
                <div className="bg-muted p-4 rounded-lg space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Stock Actual:</span>
                    <span className="font-medium">{selectedInventory.currentStock} unidades</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Stock después del refill:</span>
                    <span className="font-medium text-green-600">
                      {selectedInventory.currentStock + (refillForm.watch("quantity") || 0)} unidades
                    </span>
                  </div>
                </div>
              )}

              <FormField
                control={refillForm.control}
                name="quantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cantidad a Agregar *</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="1"
                        {...field}
                        value={field.value || ''}
                        onChange={(e) => field.onChange(e.target.value === '' ? 0 : Number(e.target.value))}
                        data-testid="input-refill-quantity"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={refillForm.control}
                name="reason"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Motivo del Refill</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Recepción de inventario, compra nueva, etc..."
                        {...field}
                        data-testid="textarea-refill-reason"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsRefillDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={refillMutation.isPending}
                  data-testid="button-save-refill"
                >
                  {refillMutation.isPending ? "Procesando..." : "Completar Refill"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}