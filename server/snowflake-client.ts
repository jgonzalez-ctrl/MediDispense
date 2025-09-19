import snowflake from 'snowflake-sdk';

// Keywords for vaccine/medication filtering
const VACCINE_KEYWORDS = [
  'vaccine', 'vaccination', 'covid', 'influenza', 'flu', 'hepatitis', 
  'pneumococcal', 'shingles', 'zoster', 'pfizer', 'moderna', 'johnson'
];

// SQL query for pending vaccine orders
const SQL_PENDING = `
SELECT
  patientid AS patient_id,
  CONCAT(firstname, ' ', lastname) AS patient_name,
  medicationname AS vaccine_name,
  ndc AS ndc,
  quantity AS quantity,
  numberofrefillsprescribed AS refills_remaining,
  prescriber AS prescriber,
  createddatetime AS order_date,
  expirationdate AS due_date,
  notes AS notes
FROM prescriptions 
WHERE numberofrefillsprescribed IS NOT NULL
AND (${VACCINE_KEYWORDS.map(k => `medicationname ILIKE '%${k}%'`).join(' OR ')})
AND pharmacyname IS NULL
ORDER BY createddatetime DESC
`;

// SQL query for in-process orders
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
AND (${VACCINE_KEYWORDS.map(k => `pm.medicationname ILIKE '%${k}%'`).join(' OR ')})
AND pm.createddatetime >= DATEADD(month, -3, CURRENT_TIMESTAMP())
QUALIFY ROW_NUMBER() OVER (
  PARTITION BY pm.patientid
  ORDER BY pm.createddatetime DESC
) = 1
ORDER BY pm.createddatetime DESC
`;

const SF_HOST = "ui72109.snowflakecomputing.com";
const SF_ACCOUNT = process.env.SNOWFLAKE_ACCOUNT || "ui72109";

interface SnowflakeConfig {
  user: string;
  password?: string;
  account: string;
  host: string;
  warehouse: string;
  database: string;
  schema: string;
  role: string;
  clientSessionKeepAlive: boolean;
  loginTimeout: number;
  networkTimeout: number;
  validateDefaultParameters: boolean;
  authenticator?: string;
  insecureMode?: boolean;
}

function assertSnowflakeEnv() {
  const required = ['SNOWFLAKE_USER', 'SNOWFLAKE_ACCOUNT', 'SNOWFLAKE_WAREHOUSE', 'SNOWFLAKE_DATABASE', 'SNOWFLAKE_SCHEMA', 'SNOWFLAKE_ROLE'];
  
  // Debug log environment variables
  console.log('Checking Snowflake environment variables:');
  required.forEach(key => {
    const value = process.env[key];
    console.log(`  ${key}: ${value ? '[SET]' : '[MISSING]'}`);
  });
  
  const missing = required.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    throw new Error(`Missing required Snowflake environment variables: ${missing.join(', ')}`);
  }
}

function getConnection(insecure: boolean = false): Promise<snowflake.Connection> {
  assertSnowflakeEnv();
  
  // Use the exact format expected by Snowflake SDK
  const config = {
    username: process.env.SNOWFLAKE_USER!,  // SDK expects 'username' not 'user'
    password: process.env.SNOWFLAKE_PASSWORD!,
    account: process.env.SNOWFLAKE_ACCOUNT!,
    warehouse: process.env.SNOWFLAKE_WAREHOUSE!,
    database: process.env.SNOWFLAKE_DATABASE!,
    schema: process.env.SNOWFLAKE_SCHEMA!,
    role: process.env.SNOWFLAKE_ROLE!,
    clientSessionKeepAlive: true,
    loginTimeout: 60000,
    networkTimeout: 60000,
    validateDefaultParameters: true,
  };

  if (insecure) {
    config.insecureMode = true;
  }

  console.log('Snowflake config (sanitized):', {
    username: config.username ? '[SET]' : '[MISSING]',
    password: config.password ? '[SET]' : '[MISSING]',
    account: config.account ? '[SET]' : '[MISSING]',
    warehouse: config.warehouse ? '[SET]' : '[MISSING]',
    database: config.database ? '[SET]' : '[MISSING]',
    schema: config.schema ? '[SET]' : '[MISSING]',
    role: config.role ? '[SET]' : '[MISSING]'
  });

  return new Promise((resolve, reject) => {
    console.log('Creating Snowflake connection...');
    const connection = snowflake.createConnection(config);
    connection.connect((err, conn) => {
      if (err) {
        console.error('Snowflake connection failed:', err);
        reject(err);
      } else {
        console.log('Snowflake connection successful!');
        resolve(conn);
      }
    });
  });
}

async function connectWithFallback(): Promise<snowflake.Connection> {
  try {
    return await getConnection(false);
  } catch (error: any) {
    if (error.message?.includes('254007') || error.message?.includes('certificate is revoked')) {
      console.warn('Falling back to insecure mode due to certificate issues');
      return await getConnection(true);
    }
    throw error;
  }
}

function executeQuery(connection: snowflake.Connection, query: string): Promise<any[]> {
  return new Promise((resolve, reject) => {
    connection.execute({
      sqlText: query,
      complete: (err, stmt, rows) => {
        if (err) {
          reject(err);
        } else {
          // Convert rows to objects with lowercase keys
          const columns = stmt.getColumns();
          const result = rows?.map(row => {
            const obj: any = {};
            columns.forEach((col, index) => {
              obj[col.getName().toLowerCase()] = row[index];
            });
            return obj;
          }) || [];
          resolve(result);
        }
      }
    });
  });
}

export async function fetchPendingOrders(): Promise<any[]> {
  let connection: snowflake.Connection | null = null;
  try {
    connection = await connectWithFallback();
    const rows = await executeQuery(connection, SQL_PENDING);
    return rows;
  } catch (error) {
    console.error('Error fetching pending orders from Snowflake:', error);
    throw error;
  } finally {
    if (connection) {
      connection.destroy((err) => {
      if (err) console.warn('Error destroying Snowflake connection:', err);
    });
    }
  }
}

export async function fetchInProcessOrders(): Promise<any[]> {
  let connection: snowflake.Connection | null = null;
  try {
    connection = await connectWithFallback();
    const rows = await executeQuery(connection, SQL_IN_PROCESS);
    return rows;
  } catch (error) {
    console.error('Error fetching in-process orders from Snowflake:', error);
    throw error;
  } finally {
    if (connection) {
      connection.destroy((err) => {
      if (err) console.warn('Error destroying Snowflake connection:', err);
    });
    }
  }
}

export async function testConnection(): Promise<boolean> {
  let connection: snowflake.Connection | null = null;
  try {
    connection = await connectWithFallback();
    await executeQuery(connection, 'SELECT 1 as test');
    return true;
  } catch (error) {
    console.error('Snowflake connection test failed:', error);
    return false;
  } finally {
    if (connection) {
      connection.destroy((err) => {
      if (err) console.warn('Error destroying Snowflake connection:', err);
    });
    }
  }
}

// Utility function to transform Snowflake data to our Order format
export function transformSnowflakeOrder(snowflakeRow: any) {
  return {
    patientName: snowflakeRow.patient_name || `Patient ${snowflakeRow.patient_id}`,
    patientId: snowflakeRow.patient_id,
    vaccineName: snowflakeRow.vaccine_name || snowflakeRow.medication_name,
    ndc: snowflakeRow.ndc || 'NDC-UNKNOWN',
    quantity: snowflakeRow.quantity || 1,
    refillsRemaining: snowflakeRow.refills_remaining || 0,
    status: 'pending',
    prescriber: snowflakeRow.prescriber,
    dueDate: snowflakeRow.due_date ? new Date(snowflakeRow.due_date) : null,
    notes: snowflakeRow.notes,
  };
}