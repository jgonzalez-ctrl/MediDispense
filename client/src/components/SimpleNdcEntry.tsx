import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useDymoPrint } from "@/hooks/useDymoPrint";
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
import { CheckCircle, Keyboard, Loader2, Printer } from "lucide-react";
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
  
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { printLabel, isReady: isPrinterReady } = useDymoPrint();

  // Manual entry mutation
  const manualMutation = useMutation({
    mutationFn: () => manualNdcEntry(order.id, ndc, pharmacistId, undefined),
    onSuccess: async (result) => {
      if (result.success && result.order) {
        queryClient.invalidateQueries({ queryKey: ['orders'] });
        
        toast({ 
          title: "Medication Confirmed", 
          description: result.message || "Medication arrival confirmed successfully.",
          variant: "default"
        });

        // Auto-print label if printer is ready
        if (isPrinterReady) {
          console.log('🖨️ DYMO printer is ready, attempting to print label...');
          const patientName = `${order.firstName || ''} ${order.lastName || ''}`.trim() || order.patientId;
          const labelData = {
            patientId: order.patientId,
            patientName: patientName,
            ndc: ndc,
            confirmationDate: new Date().toLocaleDateString('en-US'),
            medicationName: order.vaccineName
          };

          const printResult = await printLabel(labelData);
          
          if (printResult.success) {
            toast({
              title: "Label Printed",
              description: printResult.message,
              variant: "default"
            });
          } else {
            toast({
              title: "Print Warning",
              description: printResult.message,
              variant: "destructive"
            });
          }
        } else {
          console.warn('⚠️ DYMO printer is not ready');
          toast({
            title: "Printer Not Available",
            description: "DYMO printer is not ready. Please install DYMO Connect software and ensure it's running. Label printing was skipped.",
            variant: "default"
          });
        }

        onSuccess(result.order);
        handleClose();
      }
    },
    onError: (error: any) => {
      toast({ 
        title: "Error Confirming Medication", 
        description: error.message, 
        variant: "destructive" 
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ndc.trim()) {
      toast({ title: "Error", description: "NDC is required", variant: "destructive" });
      return;
    }
    manualMutation.mutate();
  };

  const handleClose = () => {
    setNdc("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5" /> Confirm Medication Arrival
          </DialogTitle>
          <DialogDescription>
            Confirm medication arrival by entering the NDC for order: {order.patientId} - {order.vaccineName}
            <div className="mt-3">
              {isPrinterReady ? (
                <div className="flex items-center gap-1 text-green-600 dark:text-green-400">
                  <Printer className="h-4 w-4" />
                  <span className="text-sm font-medium">✅ DYMO Printer Ready - Will auto-print label</span>
                </div>
              ) : (
                <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
                  <Printer className="h-4 w-4" />
                  <span className="text-sm font-medium">⚠️ DYMO Printer Not Ready - Install DYMO Connect software</span>
                </div>
              )}
            </div>
          </DialogDescription>
        </DialogHeader>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Confirm Medication Received</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="ndc-input">NDC Code of Received Medication</Label>
                <Input
                  id="ndc-input"
                  value={ndc}
                  onChange={(e) => setNdc(e.target.value)}
                  placeholder="Scan or enter NDC of received medication"
                  data-testid="input-simple-ndc"
                />
              </div>


              <div className="flex gap-2 pt-4">
                <Button 
                  type="submit" 
                  disabled={manualMutation.isPending}
                  className="flex-1"
                  data-testid="button-submit-simple-ndc"
                >
                  {manualMutation.isPending ? (
                    <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Confirming...</>
                  ) : (
                    <><CheckCircle className="h-4 w-4 mr-2" /> Confirm Arrival</>
                  )}
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={handleClose}
                  data-testid="button-cancel-simple-ndc"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </DialogContent>
    </Dialog>
  );
}