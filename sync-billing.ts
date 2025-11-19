import { storage } from "./server/storage";

async function syncBilling() {
  try {
    console.log('Iniciando sincronización de datos de facturación desde Snowflake...');
    const result = await storage.syncBillingCashPayData();
    console.log('Sincronización completada:');
    console.log('- Registros procesados:', result.recordsProcessed);
    console.log('- Nuevos registros creados:', result.newRecordsCreated);
    console.log('- Registros actualizados:', result.existingRecordsUpdated);
    process.exit(0);
  } catch (error: any) {
    console.error('Error en sincronización:', error.message);
    process.exit(1);
  }
}

syncBilling();
