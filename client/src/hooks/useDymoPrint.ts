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
        // Check if service is running
        const serviceStatus = await dymoPrintService.checkService();
        setIsServiceRunning(serviceStatus);

        if (!serviceStatus) {
          setError('DYMO service not running. Please install DYMO Connect software.');
          return;
        }

        // Initialize framework
        const initialized = await dymoPrintService.initialize();
        
        if (initialized) {
          setIsReady(true);
          
          // Get available printers
          const availablePrinters = dymoPrintService.getPrinters();
          setPrinters(availablePrinters);
          
          // Auto-select first printer
          if (availablePrinters.length > 0) {
            setSelectedPrinter(availablePrinters[0].name);
          }
          
          setError(null);
        } else {
          setError('Failed to initialize DYMO framework');
        }
      } catch (err) {
        console.error('Error initializing DYMO:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
        setIsReady(false);
      }
    };

    // Small delay to ensure DOM is ready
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
