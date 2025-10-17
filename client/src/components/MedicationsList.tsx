import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Edit, Package, AlertTriangle, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";

// Medication form schema
const medicationSchema = z.object({
  name: z.string().min(1, "Nombre es requerido"),
  genericName: z.string().optional(),
  ndc: z.string().min(1, "NDC es requerido"),
  manufacturer: z.string().optional(),
  unitSize: z.string().optional(),
  dosageForm: z.string().optional(),
  strength: z.string().optional(),
  category: z.string().default("vaccine"),
  minStockLevel: z.coerce.number().min(0).default(5),
  maxStockLevel: z.coerce.number().min(1).default(100),
});

type MedicationFormData = z.infer<typeof medicationSchema>;

interface Medication {
  id: string;
  name: string;
  genericName?: string;
  ndc: string;
  manufacturer?: string;
  unitSize?: string;
  dosageForm?: string;
  strength?: string;
  category: string;
  minStockLevel: number;
  maxStockLevel: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export function MedicationsList() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingMedication, setEditingMedication] = useState<Medication | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deletingMedication, setDeletingMedication] = useState<Medication | null>(null);
  const { toast } = useToast();

  // Fetch medications
  const { data: medications = [], isLoading } = useQuery<Medication[]>({
    queryKey: ["/api/medications"],
  });

  // Create medication mutation
  const createMedicationMutation = useMutation({
    mutationFn: (data: MedicationFormData) => 
      apiRequest("/api/medications", "POST", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/medications"] });
      handleCloseDialog();
      toast({
        title: "Medicamento creado",
        description: "El medicamento ha sido agregado exitosamente.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo crear el medicamento",
        variant: "destructive",
      });
    },
  });
  
  // Update medication mutation
  const updateMedicationMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: MedicationFormData }) =>
      apiRequest(`/api/medications/${id}`, "PATCH", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/medications"] });
      handleCloseDialog();
      toast({
        title: "Medicamento actualizado",
        description: "El medicamento ha sido modificado exitosamente.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo actualizar el medicamento",
        variant: "destructive",
      });
    },
  });
  
  // Delete medication mutation
  const deleteMedicationMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest(`/api/medications/${id}`, "DELETE"),
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/medications"] });
      setIsDeleteDialogOpen(false);
      setDeletingMedication(null);
      
      if (data.deactivated) {
        toast({
          title: "Medicamento desactivado",
          description: data.message,
        });
      } else {
        toast({
          title: "Medicamento eliminado",
          description: data.message,
        });
      }
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo eliminar el medicamento",
        variant: "destructive",
      });
    },
  });

  // Form setup
  const form = useForm<MedicationFormData>({
    resolver: zodResolver(medicationSchema),
    defaultValues: {
      name: "",
      genericName: "",
      ndc: "",
      manufacturer: "",
      unitSize: "",
      dosageForm: "",
      strength: "",
      category: "vaccine",
      minStockLevel: 5,
      maxStockLevel: 100,
    },
  });

  // Filter medications based on search
  const filteredMedications = medications.filter((med: Medication) =>
    med.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    med.ndc.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (med.manufacturer && med.manufacturer.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setIsEditMode(false);
    setEditingMedication(null);
    form.reset();
  };
  
  const handleEditMedication = (medication: Medication) => {
    setIsEditMode(true);
    setEditingMedication(medication);
    form.reset({
      name: medication.name,
      genericName: medication.genericName || "",
      ndc: medication.ndc,
      manufacturer: medication.manufacturer || "",
      unitSize: medication.unitSize || "",
      dosageForm: medication.dosageForm || "",
      strength: medication.strength || "",
      category: medication.category,
      minStockLevel: medication.minStockLevel,
      maxStockLevel: medication.maxStockLevel,
    });
    setIsDialogOpen(true);
  };
  
  const handleAddMedication = () => {
    setIsEditMode(false);
    setEditingMedication(null);
    form.reset({
      name: "",
      genericName: "",
      ndc: "",
      manufacturer: "",
      unitSize: "",
      dosageForm: "",
      strength: "",
      category: "vaccine",
      minStockLevel: 5,
      maxStockLevel: 100,
    });
    setIsDialogOpen(true);
  };
  
  const handleDeleteMedication = (medication: Medication) => {
    setDeletingMedication(medication);
    setIsDeleteDialogOpen(true);
  };
  
  const handleConfirmDelete = () => {
    if (deletingMedication) {
      deleteMedicationMutation.mutate(deletingMedication.id);
    }
  };
  
  const handleCloseDeleteDialog = () => {
    setIsDeleteDialogOpen(false);
    setDeletingMedication(null);
  };
  
  const handleSubmit = (data: MedicationFormData) => {
    if (isEditMode && editingMedication) {
      updateMedicationMutation.mutate({ id: editingMedication.id, data });
    } else {
      createMedicationMutation.mutate(data);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-center">
          <Package className="h-8 w-8 mx-auto mb-2 text-muted-foreground animate-pulse" />
          <p className="text-muted-foreground">Cargando medicamentos...</p>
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
            placeholder="Buscar medicamentos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            data-testid="input-search-medications"
          />
        </div>
        
        <Button onClick={handleAddMedication} data-testid="button-add-medication">
          <Plus className="h-4 w-4 mr-2" />
          Agregar Medicamento
        </Button>
        
        <Dialog open={isDialogOpen} onOpenChange={handleCloseDialog}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {isEditMode ? "Editar Medicamento" : "Agregar Nuevo Medicamento"}
              </DialogTitle>
              <DialogDescription>
                {isEditMode 
                  ? "Modificar información del medicamento seleccionado."
                  : "Ingresar información del medicamento para el catálogo de inventario."
                }
              </DialogDescription>
            </DialogHeader>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nombre *</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-medication-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="genericName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nombre Genérico</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-generic-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="ndc"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Código NDC *</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-ndc" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="manufacturer"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Fabricante</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-manufacturer" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="unitSize"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tamaño Unitario</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="0.5ml" data-testid="input-unit-size" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="dosageForm"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Forma Farmacéutica</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Inyección" data-testid="input-dosage-form" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="strength"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Concentración</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="600mg/3ml" data-testid="input-strength" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Categoría</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-category">
                              <SelectValue placeholder="Seleccionar categoría" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="vaccine">Vacuna</SelectItem>
                            <SelectItem value="medication">Medicamento</SelectItem>
                            <SelectItem value="supplies">Suministro</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="minStockLevel"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Stock Mínimo</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            {...field}
                            value={field.value || ''}
                            onChange={(e) => field.onChange(e.target.value === '' ? 0 : Number(e.target.value))}
                            data-testid="input-min-stock"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="maxStockLevel"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Stock Máximo</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            {...field}
                            value={field.value || ''}
                            onChange={(e) => field.onChange(e.target.value === '' ? 0 : Number(e.target.value))}
                            data-testid="input-max-stock"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={handleCloseDialog}>
                    Cancelar
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={createMedicationMutation.isPending || updateMedicationMutation.isPending}
                    data-testid="button-save-medication"
                  >
                    {(createMedicationMutation.isPending || updateMedicationMutation.isPending) 
                      ? "Guardando..." 
                      : isEditMode 
                      ? "Actualizar Medicamento"
                      : "Guardar Medicamento"
                    }
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Medications Table */}
      {filteredMedications.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-lg font-semibold mb-2">No hay medicamentos</h3>
              <p className="text-muted-foreground mb-4">
                {searchTerm 
                  ? "No se encontraron medicamentos que coincidan con la búsqueda."
                  : "No hay medicamentos registrados en el sistema."
                }
              </p>
              {!searchTerm && (
                <Button 
                  variant="outline" 
                  onClick={handleAddMedication}
                  data-testid="button-add-first-medication"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Agregar Primer Medicamento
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
                <TableHead>Medicamento</TableHead>
                <TableHead>NDC</TableHead>
                <TableHead>Fabricante</TableHead>
                <TableHead>Categoría</TableHead>
                <TableHead>Stock Mín/Máx</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredMedications.map((medication: Medication) => (
                <TableRow key={medication.id} data-testid={`row-medication-${medication.id}`}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{medication.name}</div>
                      {medication.genericName && (
                        <div className="text-sm text-muted-foreground">
                          {medication.genericName}
                        </div>
                      )}
                      {(medication.strength || medication.unitSize) && (
                        <div className="text-sm text-muted-foreground">
                          {[medication.strength, medication.unitSize].filter(Boolean).join(" - ")}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <code className="text-sm bg-muted px-1 py-0.5 rounded">
                      {medication.ndc}
                    </code>
                  </TableCell>
                  <TableCell>
                    {medication.manufacturer || (
                      <span className="text-muted-foreground">--</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant={medication.category === 'vaccine' ? 'default' : 'secondary'}>
                      {medication.category === 'vaccine' ? 'Vacuna' : 
                       medication.category === 'medication' ? 'Medicamento' : 'Suministro'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <span className="text-red-600">{medication.minStockLevel}</span>
                      {" / "}
                      <span className="text-green-600">{medication.maxStockLevel}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={medication.isActive ? 'default' : 'secondary'}>
                      {medication.isActive ? 'Activo' : 'Inactivo'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleEditMedication(medication)}
                        data-testid={`button-edit-medication-${medication.id}`}
                      >
                        <Edit className="h-3 w-3 mr-1" />
                        Editar
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleDeleteMedication(medication)}
                        data-testid={`button-delete-medication-${medication.id}`}
                      >
                        <Trash2 className="h-3 w-3 mr-1" />
                        Eliminar
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
      
      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={handleCloseDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmar Eliminación</DialogTitle>
            <DialogDescription>
              ¿Está seguro que desea eliminar el medicamento <strong>{deletingMedication?.name}</strong>?
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-2 py-4">
            <div className="flex items-start gap-2 p-3 bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-md">
              <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-amber-900 dark:text-amber-100">
                <p className="font-medium mb-1">Importante:</p>
                <ul className="list-disc list-inside space-y-1 text-amber-800 dark:text-amber-200">
                  <li>Si el medicamento tiene órdenes asociadas, será <strong>desactivado</strong> en lugar de eliminado</li>
                  <li>Si no tiene asociaciones, será <strong>eliminado permanentemente</strong></li>
                  <li>Esta acción no se puede deshacer</li>
                </ul>
              </div>
            </div>
            
            {deletingMedication && (
              <div className="text-sm text-muted-foreground space-y-1 pt-2">
                <div><strong>NDC:</strong> {deletingMedication.ndc}</div>
                {deletingMedication.manufacturer && (
                  <div><strong>Fabricante:</strong> {deletingMedication.manufacturer}</div>
                )}
              </div>
            )}
          </div>
          
          <DialogFooter>
            <Button 
              type="button" 
              variant="outline" 
              onClick={handleCloseDeleteDialog}
              data-testid="button-cancel-delete"
            >
              Cancelar
            </Button>
            <Button 
              type="button" 
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={deleteMedicationMutation.isPending}
              data-testid="button-confirm-delete"
            >
              {deleteMedicationMutation.isPending ? "Eliminando..." : "Confirmar Eliminación"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}