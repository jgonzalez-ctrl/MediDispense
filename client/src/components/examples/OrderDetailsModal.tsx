import { useState } from 'react';
import OrderDetailsModal from '../OrderDetailsModal';
import { Button } from '@/components/ui/button';
import type { Order } from '@shared/schema';

export default function OrderDetailsModalExample() {
  const [isOpen, setIsOpen] = useState(false);

  // TODO: remove mock functionality - replace with real data from Snowflake
  const mockOrder: Order = {
    id: 'ord-001',
    patientName: 'María González',
    patientId: 'PAT-12345',
    vaccineName: 'COVID-19 Vaccine (Pfizer-BioNTech)',
    ndc: '59267-1000-02',
    quantity: 1,
    refillsRemaining: 2,
    status: 'pending',
    prescriber: 'Dr. Carlos Rodríguez',
    orderDate: new Date('2024-01-15T10:30:00Z'),
    dueDate: new Date('2024-01-20T17:00:00Z'),
    notes: 'Paciente con alergia a componentes de huevo. Revisar historial médico antes de administrar.'
  };

  const handleScan = (orderId: string) => {
    console.log('Scan triggered for order:', orderId);
  };

  const handlePrepare = (orderId: string) => {
    console.log('Prepare triggered for order:', orderId);
  };

  const handleDispense = (orderId: string) => {
    console.log('Dispense triggered for order:', orderId);
  };

  return (
    <div className="p-4">
      <Button onClick={() => setIsOpen(true)}>
        Ver Detalles de Orden
      </Button>
      
      <OrderDetailsModal
        order={mockOrder}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onScan={handleScan}
        onPrepare={handlePrepare}
        onDispense={handleDispense}
      />
    </div>
  );
}