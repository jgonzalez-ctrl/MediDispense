import OrderCard from '../OrderCard';
import type { Order } from '@shared/schema';

export default function OrderCardExample() {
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

  const handleViewDetails = (orderId: string) => {
    console.log('View details triggered for order:', orderId);
  };

  return (
    <div className="max-w-md mx-auto p-4">
      <OrderCard
        order={mockOrder}
        onScan={handleScan}
        onPrepare={handlePrepare}
        onViewDetails={handleViewDetails}
      />
    </div>
  );
}