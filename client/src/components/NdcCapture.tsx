import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useDymoPrint } from "@/hooks/useDymoPrint";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Scan, Keyboard, AlertTriangle, CheckCircle, Loader2 } from "lucide-react";
import BarcodeScanner from "@/components/BarcodeScanner";
import { scanNDC, manualNdcEntry, type ApiOrder } from "@/api";

// Zod schema for manual NDC entry form
const manualNdcSchema = z.object({
  ndc: z.string()
    .min(1, "NDC is required")
    .refine((val) => {
      // Remove hyphens and validate format
      const cleaned = val.replace(/-/g, '');
      return /^\d{10,11}$/.test(cleaned);
    }, "NDC must be 10 or 11 digits (hyphens optional)"),
  overrideReason: z.string().optional(),
});

type ManualNdcForm = z.infer<typeof manualNdcSchema>;

interface NdcCaptureProps {
  order: ApiOrder;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (order: ApiOrder) => void;
  pharmacistId?: string; // For now, we'll use a default or get from context
}

export default function NdcCapture({ order, isOpen, onClose, onSuccess, pharmacistId = "default-user" }: NdcCaptureProps) {
  const [captureMode, setCaptureMode] = useState<'scan' | 'manual'>('scan');
  const [showOverrideField, setShowOverrideField] = useState(false);
  const [stockWarning, setStockWarning] = useState<string | null>(null);
  
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { printLabel, isReady: isPrinterReady } = useDymoPrint();

  // Form for manual entry
  const form = useForm<ManualNdcForm>({
    resolver: zodResolver(manualNdcSchema),
    defaultValues: {
      ndc: '',
      overrideReason: '',
    },
  });

  // Scan mutation
  const scanMutation = useMutation({
    mutationFn: (ndc: string) => scanNDC(order.id, ndc),
    onSuccess: async (updatedOrder) => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      
      toast({ 
        title: "NDC Scanned Successfully", 
        description: "Order updated with scanned NDC.",
        variant: "default"
      });

      // Auto-print label if printer is ready
      if (isPrinterReady && updatedOrder) {
        const patientName = `${updatedOrder.firstName || ''} ${updatedOrder.lastName || ''}`.trim() || updatedOrder.patientId;
        const labelData = {
          patientId: updatedOrder.patientId,
          patientName: patientName,
          ndc: updatedOrder.ndc || '',
          confirmationDate: new Date().toLocaleDateString('en-US'),
          medicationName: updatedOrder.vaccineName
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
      }

      onSuccess(updatedOrder);
      onClose();
    },
    onError: (error: any) => {
      toast({ 
        title: "Scan Error", 
        description: error.message, 
        variant: "destructive" 
      });
    },
  });

  // Manual entry mutation
  const manualMutation = useMutation({
    mutationFn: (data: { ndc: string; overrideReason?: string }) => 
      manualNdcEntry(order.id, data.ndc, pharmacistId, data.overrideReason),
    onSuccess: async (result) => {
      if (result.success && result.order) {
        queryClient.invalidateQueries({ queryKey: ['orders'] });
        
        toast({ 
          title: "NDC Entered Successfully", 
          description: result.message || "Order updated with manual NDC entry.",
          variant: "default"
        });

        // Auto-print label if printer is ready
        if (isPrinterReady && result.order) {
          const patientName = `${result.order.firstName || ''} ${result.order.lastName || ''}`.trim() || result.order.patientId;
          const labelData = {
            patientId: result.order.patientId,
            patientName: patientName,
            ndc: result.order.ndc || '',
            confirmationDate: new Date().toLocaleDateString('en-US'),
            medicationName: result.order.vaccineName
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
        }

        onSuccess(result.order);
        onClose();
        // Reset form and state
        form.reset();
        setShowOverrideField(false);
        setStockWarning(null);
      }
    },
    onError: (error: any) => {
      // Handle specific validation errors that might require override
      if (error.message.includes("stock") || error.message.includes("mismatch") || error.message.includes("not found")) {
        setStockWarning(error.message);
        setShowOverrideField(true);
        toast({ 
          title: "Validation Warning", 
          description: "Please provide override reason to proceed.", 
          variant: "destructive" 
        });
      } else {
        toast({ 
          title: "Manual Entry Error", 
          description: error.message, 
          variant: "destructive" 
        });
      }
    },
  });

  const handleScanSuccess = (ndc: string) => {
    scanMutation.mutate(ndc);
  };

  const handleManualSubmit = (data: ManualNdcForm) => {
    // Normalize NDC format
    const cleaned = data.ndc.replace(/-/g, '');
    let normalizedNdc = '';
    
    if (cleaned.length === 10) {
      // Convert 10-digit to 11-digit by padding first segment
      normalizedNdc = `0${cleaned.slice(0, 4)}-${cleaned.slice(4, 8)}-${cleaned.slice(8)}`;
    } else if (cleaned.length === 11) {
      // Format 11-digit with hyphens
      normalizedNdc = `${cleaned.slice(0, 5)}-${cleaned.slice(5, 9)}-${cleaned.slice(9)}`;
    } else {
      normalizedNdc = data.ndc; // Should not reach here due to Zod validation
    }

    manualMutation.mutate({
      ndc: normalizedNdc,
      overrideReason: data.overrideReason || undefined,
    });
  };

  const handleClose = () => {
    form.reset();
    setShowOverrideField(false);
    setStockWarning(null);
    onClose();
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {captureMode === 'scan' ? (
                <><Scan className="h-5 w-5" /> Scan NDC</>
              ) : (
                <><Keyboard className="h-5 w-5" /> Manual NDC Entry</>
              )}
            </DialogTitle>
            <DialogDescription>
              Capture NDC for order: {order.patientId} - {order.vaccineName}
              {order.ndc && (
                <div className="mt-2">
                  <Badge variant="outline" className="text-xs">
                    Expected NDC: {order.ndc}
                  </Badge>
                </div>
              )}
            </DialogDescription>
          </DialogHeader>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Label htmlFor="capture-mode-toggle" className="text-sm font-medium">
                    Capture Mode
                  </Label>
                  <div className="flex items-center gap-2">
                    <Scan className="h-4 w-4" />
                    <Switch
                      id="capture-mode-toggle"
                      checked={captureMode === 'manual'}
                      onCheckedChange={(checked) => setCaptureMode(checked ? 'manual' : 'scan')}
                      data-testid="toggle-capture-mode"
                    />
                    <Keyboard className="h-4 w-4" />
                  </div>
                </div>
                <Badge variant={captureMode === 'scan' ? 'default' : 'secondary'}>
                  {captureMode === 'scan' ? 'Scan Mode' : 'Manual Mode'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {captureMode === 'scan' ? (
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Position the barcode in the camera view to scan automatically.
                  </p>
                  <BarcodeScanner
                    isOpen={true}
                    onClose={() => {}} // Don't allow closing from within scanner
                    onScanSuccess={handleScanSuccess}
                    expectedNdc={order.ndc || undefined}
                    orderId={order.id}
                  />
                </div>
              ) : (
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(handleManualSubmit)} className="space-y-4">
                    {stockWarning && (
                      <div className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-md dark:bg-amber-900/20 dark:border-amber-800">
                        <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                        <div className="text-sm">
                          <p className="font-medium text-amber-800 dark:text-amber-200">Validation Warning</p>
                          <p className="text-amber-700 dark:text-amber-300">{stockWarning}</p>
                        </div>
                      </div>
                    )}

                    <FormField
                      control={form.control}
                      name="ndc"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>NDC Code</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter NDC (e.g., 12345-678-90 or 1234567890)"
                              {...field}
                              data-testid="input-manual-ndc"
                            />
                          </FormControl>
                          <FormDescription>
                            Enter 10 or 11 digit NDC with or without hyphens
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {showOverrideField && (
                      <FormField
                        control={form.control}
                        name="overrideReason"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Override Reason</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="Explain why you're proceeding despite the warning..."
                                {...field}
                                rows={3}
                                data-testid="textarea-override-reason"
                              />
                            </FormControl>
                            <FormDescription>
                              Required when NDC doesn't match expectations or stock is insufficient
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}

                    <div className="flex gap-2 pt-4">
                      <Button 
                        type="submit" 
                        disabled={manualMutation.isPending}
                        className="flex-1"
                        data-testid="button-submit-manual-ndc"
                      >
                        {manualMutation.isPending ? (
                          <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Processing...</>
                        ) : (
                          <><CheckCircle className="h-4 w-4 mr-2" /> Submit NDC</>
                        )}
                      </Button>
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={handleClose}
                        data-testid="button-cancel-ndc-capture"
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                </Form>
              )}
            </CardContent>
          </Card>
        </DialogContent>
      </Dialog>
    </>
  );
}