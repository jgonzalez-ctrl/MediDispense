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
  
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Manual entry mutation
  const manualMutation = useMutation({
    mutationFn: () => manualNdcEntry(order.id, ndc, pharmacistId, undefined),
    onSuccess: (result) => {
      if (result.success && result.order) {
        queryClient.invalidateQueries({ queryKey: ['orders'] });
        toast({ 
          title: "Medication Confirmed", 
          description: result.message || "Medication arrival confirmed successfully.",
          variant: "default"
        });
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