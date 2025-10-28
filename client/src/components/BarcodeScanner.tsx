import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Camera, CameraOff, CheckCircle, XCircle, RotateCcw } from "lucide-react";
import { Html5QrcodeScanner } from "html5-qrcode";

interface BarcodeScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (ndc: string) => void;
  expectedNdc?: string;
  orderId?: string;
}

export default function BarcodeScanner({ 
  isOpen, 
  onClose, 
  onScanSuccess, 
  expectedNdc,
  orderId 
}: BarcodeScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [lastScannedCode, setLastScannedCode] = useState<string>("");
  const [scanResult, setScanResult] = useState<'success' | 'error' | null>(null);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);
  const elementId = "qr-reader";

  useEffect(() => {
    if (isOpen && !scannerRef.current) {
      startScanner();
    }
    
    return () => {
      stopScanner();
    };
  }, [isOpen]);

  const startScanner = () => {
    if (scannerRef.current) {
      stopScanner();
    }

    setIsScanning(true);
    setScanResult(null);
    
    try {
      const isMobile = typeof window !== 'undefined' && window.innerWidth < 1024;
      scannerRef.current = new Html5QrcodeScanner(
        elementId,
        { 
          fps: 10, 
          qrbox: isMobile ? { width: 200, height: 200 } : { width: 250, height: 250 },
          aspectRatio: 1.777778
        },
        false
      );

      scannerRef.current.render(
        (decodedText) => {
          console.log('Barcode scanned:', decodedText);
          handleScanSuccess(decodedText);
        },
        (error) => {
          // Ignore scan errors - they're frequent during scanning
        }
      );
    } catch (error) {
      console.error('Scanner initialization error:', error);
      setIsScanning(false);
    }
  };

  const stopScanner = () => {
    if (scannerRef.current) {
      try {
        scannerRef.current.clear();
      } catch (error) {
        console.warn('Error clearing scanner:', error);
      }
      scannerRef.current = null;
    }
    setIsScanning(false);
  };

  const handleScanSuccess = (decodedText: string) => {
    setLastScannedCode(decodedText);
    
    // Validate NDC format (basic validation)
    const isValidNdc = /^\d{5}-\d{4}-\d{2}$|^\d{5}-\d{3}-\d{2}$|^\d{4}-\d{4}-\d{2}$/.test(decodedText);
    
    if (!isValidNdc) {
      setScanResult('error');
      return;
    }

    // Check if it matches expected NDC if provided
    if (expectedNdc && decodedText !== expectedNdc) {
      setScanResult('error');
      return;
    }

    setScanResult('success');
    onScanSuccess(decodedText);
    
    // Auto-close after successful scan
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  const handleClose = () => {
    stopScanner();
    onClose();
  };

  const handleRetry = () => {
    setScanResult(null);
    setLastScannedCode("");
    stopScanner();
    setTimeout(() => startScanner(), 100);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-40 p-2 sm:p-4" data-testid="modal-barcode-scanner">
      <Card className="w-full max-w-full sm:max-w-md">
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
          <CardTitle className="text-base sm:text-lg font-semibold">Scan NDC Code</CardTitle>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleClose}
            data-testid="button-close-scanner"
          >
            <CameraOff className="h-4 w-4" />
          </Button>
        </CardHeader>
        
        <CardContent className="space-y-3 sm:space-y-4">
          {expectedNdc && (
            <div className="p-2 sm:p-3 bg-muted rounded-md">
              <p className="text-xs sm:text-sm text-muted-foreground">Expected NDC:</p>
              <p className="font-mono text-xs sm:text-sm font-medium" data-testid="text-expected-ndc">
                {expectedNdc}
              </p>
            </div>
          )}

          <div className="relative">
            <div 
              id={elementId} 
              className="w-full border rounded-md overflow-hidden"
              style={{ minHeight: typeof window !== 'undefined' && window.innerWidth < 1024 ? '250px' : '300px' }}
            />
            
            {isScanning && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                <div className="border-2 border-white border-dashed w-40 h-40 sm:w-48 sm:h-48 rounded-md animate-pulse" />
              </div>
            )}
          </div>

          {lastScannedCode && (
            <div className="flex items-center gap-2 p-2 sm:p-3 rounded-md border">
              {scanResult === 'success' ? (
                <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" />
              ) : (
                <XCircle className="h-4 w-4 sm:h-5 sm:w-5 text-red-600" />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-xs sm:text-sm text-muted-foreground">Scanned Code:</p>
                <p className="font-mono text-xs sm:text-sm truncate" data-testid="text-scanned-code">
                  {lastScannedCode}
                </p>
              </div>
              <Badge 
                variant={scanResult === 'success' ? 'default' : 'destructive'}
                data-testid="status-scan-result"
              >
                {scanResult === 'success' ? 'Valid' : 'Invalid'}
              </Badge>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2">
            <Button
              variant="outline"
              onClick={handleRetry}
              className="w-full sm:flex-1"
              data-testid="button-retry-scan"
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Retry
            </Button>
            
            <Button
              variant="secondary"
              onClick={handleClose}
              className="w-full sm:flex-1"
              data-testid="button-cancel-scan"
            >
              Cancel
            </Button>
          </div>

          <div className="text-xs sm:text-sm text-muted-foreground text-center">
            Position the NDC code within the scanning area. Scanning is automatic.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}