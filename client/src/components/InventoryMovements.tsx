import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { History, Plus, TrendingUp, TrendingDown, Package, ArrowRight } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";

// Movement form schema
const movementSchema = z.object({
  inventoryId: z.string().min(1, "Seleccionar inventario es requerido"),
  quantity: z.coerce.number().refine((val) => val !== 0, "La cantidad no puede ser cero"),
  movementType: z.string().min(1, "Tipo de movimiento es requerido"),
  reason: z.string().optional(),
});

type MovementFormData = z.infer<typeof movementSchema>;

interface InventoryMovement {
  id: string;
  inventoryId: string;
  medicationId: string;
  orderId?: string;
  movementType: string;
  quantity: number;
  previousStock: number;
  newStock: number;
  reason?: string;
  performedBy?: string;
  timestamp: string;
}

interface Medication {
  id: string;
  name: string;
  ndc: string;
}

interface Inventory {
  id: string;
  medicationId: string;
  location: string;
  currentStock: number;
}

interface EnrichedMovement extends InventoryMovement {
  medication?: Medication;
  inventory?: Inventory;
}

const movementTypeLabels: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  receipt: { label: "Recepción", color: "bg-green-100 text-green-800", icon: TrendingUp },
  dispensing: { label: "Dispensado", color: "bg-blue-100 text-blue-800", icon: TrendingDown },
  adjustment: { label: "Ajuste", color: "bg-yellow-100 text-yellow-800", icon: Package },
  waste: { label: "Desperdicio", color: "bg-red-100 text-red-800", icon: TrendingDown },
  transfer: { label: "Transferencia", color: "bg-purple-100 text-purple-800", icon: ArrowRight },
};

export function InventoryMovements() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();

  // Fetch movements
  const { data: movements = [], isLoading } = useQuery<InventoryMovement[]>({
    queryKey: ["/api/inventory/movements"],
  });

  // Fetch medications for reference
  const { data: medications = [] } = useQuery<Medication[]>({
    queryKey: ["/api/medications"],
  });

  // Fetch inventory for the form
  const { data: inventoryItems = [] } = useQuery<Inventory[]>({
    queryKey: ["/api/inventory"],
  });

  // Create movement mutation
  const createMovementMutation = useMutation({
    mutationFn: (data: MovementFormData) =>
      apiRequest("/api/inventory/movements", "POST", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/inventory/movements"] });
      queryClient.invalidateQueries({ queryKey: ["/api/inventory"] });
      setIsDialogOpen(false);
      form.reset();
      toast({
        title: "Movimiento registrado",
        description: "El movimiento de inventario ha sido procesado exitosamente.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo registrar el movimiento",
        variant: "destructive",
      });
    },
  });

  // Form setup
  const form = useForm<MovementFormData>({
    resolver: zodResolver(movementSchema),
    defaultValues: {
      inventoryId: "",
      quantity: 0,
      movementType: "",
      reason: "",
    },
  });

  // Enrich movements with medication info
  const enrichedMovements: EnrichedMovement[] = movements.map((movement) => ({
    ...movement,
    medication: medications.find((med) => med.id === movement.medicationId),
    inventory: inventoryItems.find((inv) => inv.id === movement.inventoryId),
  }));

  // Filter movements based on search
  const filteredMovements = enrichedMovements.filter((movement) =>
    movement.medication?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    movement.medication?.ndc.toLowerCase().includes(searchTerm.toLowerCase()) ||
    movement.movementType.toLowerCase().includes(searchTerm.toLowerCase()) ||
    movement.reason?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = (data: MovementFormData) => {
    createMovementMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-center">
          <History className="h-8 w-8 mx-auto mb-2 text-muted-foreground animate-pulse" />
          <p className="text-muted-foreground">Cargando movimientos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Search and Add Controls */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex-1 max-w-md">
          <Input
            placeholder="Buscar movimientos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            data-testid="input-search-movements"
          />
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-movement">
              <Plus className="h-4 w-4 mr-2" />
              Registrar Movimiento
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Registrar Movimiento de Inventario</DialogTitle>
              <DialogDescription>
                Agregar un movimiento de entrada, salida o ajuste al inventario.
              </DialogDescription>
            </DialogHeader>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="inventoryId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Elemento de Inventario *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-inventory">
                            <SelectValue placeholder="Seleccionar inventario" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {inventoryItems.map((inventory) => {
                            const medication = medications.find((med) => med.id === inventory.medicationId);
                            return (
                              <SelectItem key={inventory.id} value={inventory.id}>
                                {medication?.name || "Medicamento desconocido"} - {inventory.location}
                                {" "}(Stock: {inventory.currentStock})
                              </SelectItem>
                            );
                          })}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="quantity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Cantidad *</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="Positivo = entrada, Negativo = salida"
                            {...field}
                            value={field.value || ''}
                            onChange={(e) => field.onChange(e.target.value === '' ? 0 : Number(e.target.value))}
                            data-testid="input-quantity"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="movementType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tipo de Movimiento *</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-movement-type">
                              <SelectValue placeholder="Seleccionar tipo" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="receipt">Recepción</SelectItem>
                            <SelectItem value="dispensing">Dispensado</SelectItem>
                            <SelectItem value="adjustment">Ajuste</SelectItem>
                            <SelectItem value="waste">Desperdicio</SelectItem>
                            <SelectItem value="transfer">Transferencia</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="reason"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Razón/Comentarios</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Describir el motivo del movimiento..."
                          {...field}
                          data-testid="textarea-movement-reason"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    disabled={createMovementMutation.isPending}
                    data-testid="button-save-movement"
                  >
                    {createMovementMutation.isPending ? "Procesando..." : "Registrar Movimiento"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Movements Table */}
      {filteredMovements.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <History className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">No hay movimientos</h3>
              <p className="text-muted-foreground mb-4">
                {searchTerm
                  ? "No se encontraron movimientos que coincidan con la búsqueda."
                  : "No hay movimientos de inventario registrados."
                }
              </p>
              {!searchTerm && (
                <Button
                  variant="outline"
                  onClick={() => setIsDialogOpen(true)}
                  data-testid="button-add-first-movement"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Registrar Primer Movimiento
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fecha/Hora</TableHead>
                <TableHead>Medicamento</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Cantidad</TableHead>
                <TableHead>Stock Anterior</TableHead>
                <TableHead>Stock Nuevo</TableHead>
                <TableHead>Razón</TableHead>
                <TableHead>Usuario</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredMovements.map((movement) => {
                const typeInfo = movementTypeLabels[movement.movementType] || {
                  label: movement.movementType,
                  color: "bg-gray-100 text-gray-800",
                  icon: Package,
                };
                const IconComponent = typeInfo.icon;

                return (
                  <TableRow key={movement.id} data-testid={`row-movement-${movement.id}`}>
                    <TableCell>
                      <div className="text-sm">
                        <div>{new Date(movement.timestamp).toLocaleDateString()}</div>
                        <div className="text-muted-foreground">
                          {new Date(movement.timestamp).toLocaleTimeString()}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">
                          {movement.medication?.name || "Medicamento desconocido"}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {movement.inventory?.location && `${movement.inventory.location} • `}
                          NDC: {movement.medication?.ndc || "--"}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={typeInfo.color}>
                        <IconComponent className="h-3 w-3 mr-1" />
                        {typeInfo.label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span
                        className={`font-medium ${
                          movement.quantity > 0
                            ? "text-green-600"
                            : movement.quantity < 0
                            ? "text-red-600"
                            : "text-muted-foreground"
                        }`}
                      >
                        {movement.quantity > 0 ? "+" : ""}{movement.quantity}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="text-muted-foreground">{movement.previousStock}</span>
                    </TableCell>
                    <TableCell>
                      <span className="font-medium">{movement.newStock}</span>
                    </TableCell>
                    <TableCell>
                      <div className="max-w-48 text-sm">
                        {movement.reason ? (
                          <span className="text-muted-foreground">{movement.reason}</span>
                        ) : (
                          <span className="text-muted-foreground italic">--</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-muted-foreground text-sm">
                        {movement.performedBy || "Sistema"}
                      </span>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}