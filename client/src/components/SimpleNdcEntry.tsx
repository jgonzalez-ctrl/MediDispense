import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CheckCircle, Keyboard, Loader2 } from "lucide-react";
import { manualNdcEntry, type ApiOrder } from "@/api";

interface SimpleNdcEntryProps {
  order: ApiOrder;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (order: ApiOrder) => void;
  pharmacistId: string;
}

export default function SimpleNdcEntry({ order, isOpen, onClose, onSuccess, pharmacistId }: SimpleNdcEntryProps) {
  const [ndc, setNdc] = useState("");
  const [overrideReason, setOverrideReason] = useState("");
  const [showOverride, setShowOverride] = useState(false);
  
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Manual entry mutation
  const manualMutation = useMutation({
    mutationFn: () => manualNdcEntry(order.id, ndc, pharmacistId, overrideReason || undefined),
    onSuccess: (result) => {
      if (result.success && result.order) {
        queryClient.invalidateQueries({ queryKey: ['orders'] });
        toast({ 
          title: "NDC Entrada Exitosa", 
          description: result.message || "Orden actualizada con entrada manual de NDC.",
          variant: "default"
        });
        onSuccess(result.order);
        handleClose();
      }
    },
    onError: (error: any) => {
      if (error.message.includes("stock") || error.message.includes("mismatch") || error.message.includes("not found")) {
        setShowOverride(true);
        toast({ 
          title: "Advertencia de Validación", 
          description: "Proporciona una razón de anulación para continuar.", 
          variant: "destructive" 
        });
      } else {
        toast({ 
          title: "Error de Entrada Manual", 
          description: error.message, 
          variant: "destructive" 
        });
      }
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ndc.trim()) {
      toast({ title: "Error", description: "NDC es requerido", variant: "destructive" });
      return;
    }
    manualMutation.mutate();
  };

  const handleClose = () => {
    setNdc("");
    setOverrideReason("");
    setShowOverride(false);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Keyboard className="h-5 w-5" /> Entrada Manual de NDC
          </DialogTitle>
          <DialogDescription>
            Ingresa NDC para orden: {order.patientId} - {order.vaccineName}
          </DialogDescription>
        </DialogHeader>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Información de NDC</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="ndc-input">Código NDC</Label>
                <Input
                  id="ndc-input"
                  value={ndc}
                  onChange={(e) => setNdc(e.target.value)}
                  placeholder="Ingresa NDC (ej: 12345-678-90)"
                  data-testid="input-simple-ndc"
                />
              </div>

              {showOverride && (
                <div className="space-y-2">
                  <Label htmlFor="override-input">Razón de Anulación</Label>
                  <Input
                    id="override-input"
                    value={overrideReason}
                    onChange={(e) => setOverrideReason(e.target.value)}
                    placeholder="Explica por qué procedes..."
                    data-testid="input-override-reason"
                  />
                </div>
              )}

              <div className="flex gap-2 pt-4">
                <Button 
                  type="submit" 
                  disabled={manualMutation.isPending}
                  className="flex-1"
                  data-testid="button-submit-simple-ndc"
                >
                  {manualMutation.isPending ? (
                    <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Procesando...</>
                  ) : (
                    <><CheckCircle className="h-4 w-4 mr-2" /> Enviar NDC</>
                  )}
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={handleClose}
                  data-testid="button-cancel-simple-ndc"
                >
                  Cancelar
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </DialogContent>
    </Dialog>
  );
}