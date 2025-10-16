import { useState, useEffect, useCallback } from 'react';
import { dymoPrintService, LabelData } from '@/services/dymo-print.service';

export interface UseDymoPrintResult {
  isReady: boolean;
  printers: any[];
  selectedPrinter: string | null;
  setSelectedPrinter: (printer: string) => void;
  printLabel: (data: LabelData) => Promise<{ success: boolean; message: string }>;
  getLabelPreview: (data: LabelData) => Promise<string | null>;
  isServiceRunning: boolean;
  error: string | null;
}

export function useDymoPrint(): UseDymoPrintResult {
  const [isReady, setIsReady] = useState(false);
  const [printers, setPrinters] = useState<any[]>([]);
  const [selectedPrinter, setSelectedPrinter] = useState<string | null>(null);
  const [isServiceRunning, setIsServiceRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const initializeDymo = async () => {
      try {
        console.log('🖨️ [useDymoPrint] Starting DYMO initialization...');
        
        // Check if service is running
        const serviceStatus = await dymoPrintService.checkService();
        setIsServiceRunning(serviceStatus);
        console.log(`🖨️ [useDymoPrint] Service status: ${serviceStatus}`);

        if (!serviceStatus) {
          const errorMsg = 'DYMO service not running. Please install DYMO Connect software.';
          console.warn(`⚠️ [useDymoPrint] ${errorMsg}`);
          setError(errorMsg);
          return;
        }

        // Initialize framework
        console.log('🖨️ [useDymoPrint] Initializing DYMO framework...');
        const initialized = await dymoPrintService.initialize();
        console.log(`🖨️ [useDymoPrint] Framework initialized: ${initialized}`);
        
        if (initialized) {
          setIsReady(true);
          
          // Get available printers
          const availablePrinters = dymoPrintService.getPrinters();
          console.log(`🖨️ [useDymoPrint] Found ${availablePrinters.length} printers:`, availablePrinters);
          
          // Log printer names for debugging
          availablePrinters.forEach((printer, index) => {
            console.log(`  📝 Printer ${index + 1}: "${printer.name}" (${printer.printerType})`);
          });
          
          setPrinters(availablePrinters);
          
          // Auto-select printer with intelligent priority:
          // 1. First try to find "450 Duo" printer
          // 2. Then any physical DYMO printer (not Turbo if Duo exists)
          // 3. Finally fall back to first available
          if (availablePrinters.length > 0) {
            let selectedPrinterName = availablePrinters[0].name;
            
            // Try to find 450 Duo Label printer first
            const duoPrinter = availablePrinters.find(p => 
              p.name.toLowerCase().includes('duo')
            );
            
            if (duoPrinter) {
              selectedPrinterName = duoPrinter.name;
              console.log(`🎯 [useDymoPrint] Found Duo printer: ${selectedPrinterName}`);
            } else {
              console.log(`🖨️ [useDymoPrint] No Duo printer found, using: ${selectedPrinterName}`);
            }
            
            setSelectedPrinter(selectedPrinterName);
            console.log(`✅ [useDymoPrint] Auto-selected printer: ${selectedPrinterName}`);
          } else {
            console.warn('⚠️ [useDymoPrint] No DYMO printers found');
          }
          
          setError(null);
          console.log('✅ [useDymoPrint] DYMO initialization complete and ready');
        } else {
          const errorMsg = 'Failed to initialize DYMO framework';
          console.error(`❌ [useDymoPrint] ${errorMsg}`);
          setError(errorMsg);
        }
      } catch (err) {
        console.error('❌ [useDymoPrint] Error initializing DYMO:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
        setIsReady(false);
      }
    };

    // Small delay to ensure DOM is ready
    console.log('🖨️ [useDymoPrint] Scheduling DYMO initialization in 500ms...');
    const timer = setTimeout(initializeDymo, 500);
    
    return () => clearTimeout(timer);
  }, []);

  const printLabel = useCallback(
    async (data: LabelData): Promise<{ success: boolean; message: string }> => {
      if (!isReady) {
        return {
          success: false,
          message: 'DYMO printer not ready. Please check your setup.'
        };
      }

      return dymoPrintService.printLabel(data, selectedPrinter || undefined);
    },
    [isReady, selectedPrinter]
  );

  const getLabelPreview = useCallback(
    async (data: LabelData): Promise<string | null> => {
      if (!isReady) {
        return null;
      }

      return dymoPrintService.getLabelPreview(data);
    },
    [isReady]
  );

  return {
    isReady,
    printers,
    selectedPrinter,
    setSelectedPrinter,
    printLabel,
    getLabelPreview,
    isServiceRunning,
    error
  };
}
