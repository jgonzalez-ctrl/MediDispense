import { useState } from 'react';
import BarcodeScanner from '../BarcodeScanner';
import { Button } from '@/components/ui/button';

export default function BarcodeScannerExample() {
  const [isOpen, setIsOpen] = useState(false);
  const [lastScannedCode, setLastScannedCode] = useState<string>('');

  const handleScanSuccess = (ndc: string) => {
    console.log('Scanned NDC:', ndc);
    setLastScannedCode(ndc);
  };

  return (
    <div className="p-4 space-y-4">
      <Button onClick={() => setIsOpen(true)}>
        Abrir Escáner
      </Button>
      
      {lastScannedCode && (
        <div className="p-3 bg-muted rounded-md">
          <p className="text-sm text-muted-foreground">Último código escaneado:</p>
          <p className="font-mono">{lastScannedCode}</p>
        </div>
      )}
      
      <BarcodeScanner
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onScanSuccess={handleScanSuccess}
        expectedNdc="59267-1000-02"
      />
    </div>
  );
}