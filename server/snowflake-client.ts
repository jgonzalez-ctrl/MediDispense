import snowflake from 'snowflake-sdk';

// Specific medication keywords for vaccine-related orders from doctors
const KEYWORDS = ["Apretude", "Cabenuva", "Yeztugo", "Sunlenca"];

// SQL query for pending orders from doctors
const SQL_PENDING = `
SELECT
patientid,
createddatetime,
createdby,
prescriber,
medicationname,
administeredexpirationdate
FROM patientmedication
WHERE numberofrefillsprescribed IS NOT NULL
AND (${KEYWORDS.map(k => `medicationname ILIKE '%${k}%'`).join(' OR ')})
AND pharmacyname IS NULL
ORDER BY createddatetime DESC
`;

// SQL query for in-process orders from doctors
const SQL_IN_PROCESS = `
SELECT
pm.patientid AS patient_id,
pm.createdby AS created_by,
pm.prescriber AS prescriber,
pm.medicationname AS medication_name,
pm.administeredexpirationdate AS administered_expiration_date,
pm.createddatetime AS created_datetime
FROM patientmedication pm
WHERE pm.dosageform = 'mL'
AND (${KEYWORDS.map(k => `pm.medicationname ILIKE '%${k}%'`).join(' OR ')})
AND pm.createddatetime >= DATEADD(month, -3, CURRENT_TIMESTAMP())
QUALIFY ROW_NUMBER() OVER (
PARTITION BY pm.patientid
ORDER BY pm.createddatetime DESC
) = 1
ORDER BY pm.createddatetime DESC
`;

export class SnowflakeClient {
  private connection: snowflake.Connection | null = null;
  private connectingPromise: Promise<snowflake.Connection> | null = null;

  constructor() {
    // Connection will be established when needed
  }

  private async getConnection(): Promise<snowflake.Connection> {
    if (this.connection) {
      return this.connection;
    }

    // If already connecting, wait for that promise
    if (this.connectingPromise) {
      return this.connectingPromise;
    }

    // Start new connection
    this.connectingPromise = new Promise((resolve, reject) => {
      const conn = snowflake.createConnection({
        account: process.env.SNOWFLAKE_ACCOUNT || 'ui72109',
        username: process.env.SNOWFLAKE_USER,
        password: process.env.SNOWFLAKE_PASSWORD,
        database: process.env.SNOWFLAKE_DATABASE,
        schema: process.env.SNOWFLAKE_SCHEMA,
        warehouse: process.env.SNOWFLAKE_WAREHOUSE,
        role: process.env.SNOWFLAKE_ROLE,
      });

      conn.connect((err, connection) => {
        if (err) {
          console.error('Failed to connect to Snowflake:', err);
          this.connectingPromise = null; // Reset for retry
          reject(err);
        } else {
          console.log('Successfully connected to Snowflake');
          this.connection = connection; // Only set after successful connect
          this.connectingPromise = null;
          resolve(connection);
        }
      });
    });

    return this.connectingPromise;
  }

  private async executeQuery(query: string): Promise<any[]> {
    const connection = await this.getConnection();

    return new Promise((resolve, reject) => {
      connection.execute({
        sqlText: query,
        complete: (err, stmt, rows) => {
          if (err) {
            console.error('Snowflake query error:', err);
            reject(err);
          } else {
            resolve(rows || []);
          }
        }
      });
    });
  }

  // Fetch pending orders from doctors (pharmacyname IS NULL)
  async fetchPendingOrders(): Promise<any[]> {
    try {
      const rows = await this.executeQuery(SQL_PENDING);
      console.log(`Fetched ${rows.length} pending orders from Snowflake`);
      return rows;
    } catch (error) {
      console.error('Error fetching pending orders:', error);
      throw error;
    }
  }

  // Fetch in-process orders from doctors  
  async fetchInProcessOrders(): Promise<any[]> {
    try {
      const rows = await this.executeQuery(SQL_IN_PROCESS);
      console.log(`Fetched ${rows.length} in-process orders from Snowflake`);
      return rows;
    } catch (error) {
      console.error('Error fetching in-process orders:', error);
      throw error;
    }
  }

  // Transform Snowflake data to our local Order schema
  transformToLocalOrder(snowflakeRow: any, status: string = 'pending'): any {
    // Create deterministic ID based on patient ID and creation date
    const patientId = snowflakeRow.PATIENTID || snowflakeRow.patient_id || 'unknown';
    const createdDate = snowflakeRow.CREATEDDATETIME || snowflakeRow.created_datetime;
    const medicationName = snowflakeRow.MEDICATIONNAME || snowflakeRow.medication_name || 'unknown';
    
    // Create more robust deterministic ID
    const timestamp = createdDate ? new Date(createdDate).getTime() : Date.now();
    const safePatientId = String(patientId).replace(/[^a-zA-Z0-9]/g, '_');
    const deterministicId = `sf-${safePatientId}-${timestamp}`;
    
    return {
      // Use deterministic ID to maintain identity across fetches
      id: deterministicId,
      patientName: snowflakeRow.PATIENTID || snowflakeRow.patient_id,
      patientId: snowflakeRow.PATIENTID || snowflakeRow.patient_id,
      vaccineName: snowflakeRow.MEDICATIONNAME || snowflakeRow.medication_name,
      ndc: this.extractNDC(snowflakeRow.MEDICATIONNAME || snowflakeRow.medication_name),
      quantity: 1, // Default for vaccines
      refillsRemaining: 0, // Usually single dose for these medications
      status: status,
      prescriber: snowflakeRow.PRESCRIBER || snowflakeRow.prescriber,
      orderDate: new Date(snowflakeRow.CREATEDDATETIME || snowflakeRow.created_datetime),
      dueDate: snowflakeRow.ADMINISTEREDEXPIRATIONDATE ? 
        new Date(snowflakeRow.ADMINISTEREDEXPIRATIONDATE || snowflakeRow.administered_expiration_date) : 
        null,
      notes: `Orden externa desde Snowflake - Medicamento: ${snowflakeRow.MEDICATIONNAME || snowflakeRow.medication_name}`,
      isExternal: true // Flag to identify external orders
    };
  }

  // Extract NDC code from medication name (simple pattern matching)
  private extractNDC(medicationName: string): string {
    // Try to extract NDC pattern from medication name
    const ndcPattern = /\d{5}-\d{3,4}-\d{2}/;
    const match = medicationName?.match(ndcPattern);
    
    if (match) {
      return match[0];
    }

    // Generate placeholder NDC for known medications
    const medicationMap: { [key: string]: string } = {
      'Apretude': '49281-0401-88',
      'Cabenuva': '49281-0402-88', 
      'Yeztugo': '49281-0403-88',
      'Sunlenca': '49281-0404-88'
    };

    for (const [med, ndc] of Object.entries(medicationMap)) {
      if (medicationName?.toLowerCase().includes(med.toLowerCase())) {
        return ndc;
      }
    }

    // Fallback NDC
    return '00000-000-00';
  }

  // Sync all external orders
  async syncExternalOrders(): Promise<{ pending: any[], inProcess: any[] }> {
    try {
      const [pendingRows, inProcessRows] = await Promise.all([
        this.fetchPendingOrders(),
        this.fetchInProcessOrders()
      ]);

      const pendingOrders = pendingRows.map(row => this.transformToLocalOrder(row, 'pending'));
      const inProcessOrders = inProcessRows.map(row => this.transformToLocalOrder(row, 'scanning'));

      return {
        pending: pendingOrders,
        inProcess: inProcessOrders
      };
    } catch (error) {
      console.error('Error syncing external orders:', error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    if (this.connection) {
      return new Promise((resolve) => {
        this.connection!.destroy((err) => {
          if (err) {
            console.error('Error disconnecting from Snowflake:', err);
          } else {
            console.log('Disconnected from Snowflake');
          }
          this.connection = null;
          resolve();
        });
      });
    }
  }
}

export const snowflakeClient = new SnowflakeClient();