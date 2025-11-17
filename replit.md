# PharmDispense - Pharmaceutical Vaccine Dispensing System

## Overview
PharmDispense is a comprehensive pharmaceutical dispensing system for vaccine management in healthcare. It provides a complete workflow for pharmacists to manage vaccine orders, perform NDC scanning for verification, and track dispensing activities. The system integrates with Snowflake for prescription order synchronization and uses local storage for operational efficiency. It features a React-based frontend with TypeScript, an Express.js backend, and a PostgreSQL database with Drizzle ORM, including barcode scanning, real-time order synchronization, and a healthcare-focused design system.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### UI/UX Decisions
The frontend uses React 18 with TypeScript, Radix UI primitives, and shadcn/ui components. Tailwind CSS with custom variables implements a healthcare-focused design system following Material Design principles, emphasizing clarity and accessibility with semantic color coding. Typography uses Inter font. The application supports light/dark themes and is a Progressive Web App (PWA) with offline capabilities and a mobile-responsive design, adapting layouts for different screen sizes.

### Technical Implementations
The client-side uses React Query for server state management and React hooks for local state, with Wouter for routing. The server is a RESTful API built with Express.js and TypeScript, employing a layered architecture. PostgreSQL with Drizzle ORM is the primary database, designed with UUID primary keys, foreign key relationships, and audit fields. Barcode scanning is integrated using ZXing, supporting real-time camera input and validation. Automated injection scheduling for long-acting medications follows a Day 0/30/60 protocol, with in-app notifications for reminders and no-show alerts. A label printing system is integrated for DYMO LabelWriter 450 Turbo printers, automatically printing labels upon NDC confirmation.

### Feature Specifications
- **Audit Trail System**: Detailed audit trails for all medication-related actions, tracking user actions and timestamps for regulatory compliance.
- **External Data Synchronization**: Integrates with Snowflake databases for prescription order management via secure API key authentication, featuring periodic synchronization with intelligent UPSERT operations, automatic status updates (pending to in_process), duplicate detection and removal based on patientId + medicationName + similar dates, and data quality validation (mandatory patient name). Secure endpoint: `/api/orders/sync` requires SYNC_API_KEY environment variable.
- **B20 Diagnosis Tracking**: Automated synchronization of HIV (B20) diagnosis information from Snowflake to local database. The system executes a SQL query that joins PATIENT, appointment, CLINICALENCOUNTER, and PATIENTPROBLEM tables to identify patients with chronic B20 diagnosis, then performs idempotent batch updates with transaction support. Accessible via Settings page (Manager/Admin only) through `/api/sync/b20-diagnosis` endpoint, returning reconciliation statistics (patientsMatched, ordersUpdated, patientsNotFound) with full audit logging.
- **Care Manager Patient Sync**: Manual synchronization of BLISSCARE PROGRAM patients from Snowflake via Settings page (accessible to Care Manager, Admin, and Manager roles). The `/api/care-manager/sync` endpoint fetches patient data including visit history, diagnosis status, and demographics. Returns sync statistics (patientsUpdated, skippedCount) and updates sync state. Complements hourly automatic sync service with on-demand refresh capability. Scheduled sync uses `/api/care-manager/sync-scheduled` endpoint with API key authentication.
- **Care Manager Dashboard Filtering**: Dashboard displays only BLISS CARES PROGRAM patients who have at least one medication order with an assigned NDC code. Patients with pending orders lacking NDC assignment will not appear until NDC is assigned through the main medication dispensing workflow. This ensures Care Managers focus on patients ready for medication administration tracking.
- **Last Administered Tracking** (November 14, 2025): Enhanced query logic to display all medication administrations (dosageForm='mL') for Apretude/Cabenuva medications within the last 2 years, including orphaned administrations without associated orders. Uses UNION strategy combining matched_with_order (administrations with orders) and orphaned_admin (administrations without orders) CTEs. ROW_NUMBER partitioning ensures each administration pairs with its most recent prior order (PARTITION BY patientid, med_group, admin_createddatetime ORDER BY med_createddatetime DESC) to prevent metadata misattribution of order_prescriber, med_createddatetime, and days_to_admin fields. **Performance Optimization**: lastAdministered data is cached in the local database during hourly sync, eliminating the 2-4 second Snowflake query delay on every dashboard load. Care Manager dashboard now loads in ~250ms reading from local PostgreSQL instead of querying Snowflake each time. **Critical Bug Fix** (November 17, 2025): Resolved two bugs preventing lastAdministered data from persisting: (1) Fixed field name typo in snowflake-client.ts line 757 (ADMIN_CREATEDDATETIME → adminCreatedDateTime), (2) Fixed type mismatch in Map lookup where patient IDs were numbers but Map keys were strings - now uses String(patient.id) for lookup. This fix enables 268 patients to successfully display Last Administered dates in the Care Manager dashboard.
- **Insurance Expiration Indicators** (November 14, 2025): Care Manager dashboard displays insurance expiration status with visual indicators - red badge if expired (past date), yellow badge if expiring within 30 days, normal text if valid (more than 30 days). Status calculated using getInsuranceExpirationStatus() function with normalized day-level comparison to current date.
- **Dispensing Workflow**: Requires NDC assignment before dispensing; validates NDC presence to ensure data integrity.
- **Role-Based Dashboard Filtering**: Provides intelligent filtering for different user roles (e.g., Front Desk, Nurse) to ensure they see only relevant orders, optimizing workflow efficiency.
- **PWA and Mobile Responsiveness**: Full offline capabilities and adaptive layouts for mobile devices and tablets, including a card-based layout for dashboards on smaller screens.

### System Design Choices
The system uses a component-based architecture for the frontend and a layered architecture for the backend. Database design prioritizes data integrity and auditability. External data synchronization is designed for high reliability and data consistency, preventing duplicates and ensuring data quality. The notification system is integrated directly into the platform, eliminating external dependencies for alerts.

## External Dependencies

### Database and ORM
- **PostgreSQL**: Primary database (Neon serverless PostgreSQL)
- **Drizzle ORM**: Type-safe database toolkit
- **@neondatabase/serverless**: Serverless PostgreSQL client

### External Data Sources
- **Snowflake**: Enterprise data warehouse
- **snowflake-sdk**: Official Node.js connector for Snowflake

### Frontend Libraries
- **React Query (@tanstack/react-query)**: Server state management
- **Radix UI**: UI primitives
- **shadcn/ui**: Component library
- **Wouter**: Routing library
- **Tailwind CSS**: CSS framework

### Barcode and Scanning
- **@zxing/browser**: Browser-based barcode scanning
- **@zxing/library**: Core ZXing library
- **html5-qrcode**: HTML5 QR code/barcode scanner

### Development Tools
- **Vite**: Build tool
- **TypeScript**: Type-safe development
- **ESBuild**: JavaScript bundler

### Authentication and Security
- **connect-pg-simple**: PostgreSQL session store

### Validation and Forms
- **Zod**: Schema validation
- **React Hook Form**: Performant forms
- **@hookform/resolvers**: Validation resolvers

### Utility Libraries
- **date-fns**: Date utility library
- **clsx**: Conditional className utility
- **class-variance-authority**: Variant-based component APIs

## Snowflake Integration Setup

### Using Published App with Snowflake (No ngrok Required)

When the PharmDispense application is published on Replit, it automatically receives enterprise-grade HTTPS support through Replit's deployment infrastructure. This means you can connect Snowflake directly to your published application without needing tunneling tools like ngrok.

#### Published App URL
Your published application URL: `https://medi-dispense-jgonzalez35.replit.app`

#### Step-by-Step Snowflake Configuration

1. **Use the Published HTTPS URL Directly**
   - No ngrok installation or configuration needed
   - No local tunneling required
   - Automatic SSL/TLS certificate management by Replit

2. **Generate a Secure API Key**
   - Create a strong, unique API key for your production deployment
   - Example generation (use any method to create a random key):
     ```bash
     # Generate a secure random key
     openssl rand -base64 32
     ```
   - Store this key securely and add it as an environment variable in Replit:
     - Go to Replit Secrets (lock icon in left sidebar)
     - Add secret: `SYNC_API_KEY` = `your-generated-secure-key`
   - **NEVER** share or commit this key to version control

3. **Configure Snowflake Integration**
   - Use the sync endpoint: `https://medi-dispense-jgonzalez35.replit.app/api/orders/sync`
   - The endpoint requires API key authentication (not user session)
   - Add your API key in Snowflake configuration using one of these headers:
     - `X-API-Key: your-secure-api-key`
     - Or: `Authorization: Bearer your-secure-api-key`

4. **Automatic Features During Sync**
   - **Status Auto-Update**: Orders with status "pending" are automatically changed to "in_process"
   - **Duplicate Removal** (November 17, 2025): System automatically detects and removes duplicate orders based on patient ID + medication name. **Priority Logic**: When duplicates are found, the system keeps the order with NDC assigned (if any), otherwise keeps the most recent order. This ensures NDC assignments are never lost during cleanup.
   - **Data Validation**: Orders without patient names (firstName and lastName) are rejected
   - **UPSERT Logic**: Existing orders are updated, new orders are inserted - no duplicates
   - **Local Data Preservation** (Critical Fix - November 2025):
     - **NDC Preservation**: Local NDC assignments are ALWAYS preserved during sync (Snowflake doesn't manage NDC data)
     - **Appointment Preservation**: Locally-scheduled appointment dates are ALWAYS preserved (local scheduling takes priority)
     - **Status Protection**: Advanced statuses (dispensed, administered, cancelled, completed) are protected from being overwritten
     - **Demographic Updates**: Patient names, insurance, and visit history are still updated from Snowflake
     - Implementation: Uses `COALESCE(local_value, snowflake_value)` to prioritize local data for NDC and appointments
     - This prevents the hourly sync from accidentally erasing NDC assignments or scheduled appointments
   - **Appointment Date Range** (November 17, 2025):
     - Care Manager patient sync now retrieves appointments from current year (2025) through end of next year (2026)
     - Changed from `DATEADD('YEAR', 1, ...)` to `DATEADD('YEAR', 2, ...)` to capture future appointments like 01/07/2026
     - Ensures "Next Visit" column displays appointments scheduled into next calendar year
   - **Timezone Date Fix** (November 17, 2025):
     - Created `formatDateLocal()` helper function in CareManagerDashboard.tsx to prevent timezone-related date display issues
     - Dates from Snowflake (in UTC) were displaying one day earlier when converted to local timezone
     - Solution: Extract UTC year/month/day components directly and format without timezone conversion
     - Applied to all date fields: Last Visit, Next Visit, Last Administered, Date of Birth, Insurance Expiration, Target Date
     - Example: 11/07/2025 in database now correctly displays as 11/07/2025 instead of 11/06/2025

5. **Testing the Integration**
   - Test with curl (replace YOUR_API_KEY with your actual key):
     ```bash
     curl -X POST https://medi-dispense-jgonzalez35.replit.app/api/orders/sync \
       -H "X-API-Key: YOUR_API_KEY"
     ```
   - Or with Authorization header:
     ```bash
     curl -X POST https://medi-dispense-jgonzalez35.replit.app/api/orders/sync \
       -H "Authorization: Bearer YOUR_API_KEY"
     ```
   - Monitor the application logs for sync success messages
   - Check the dashboard to verify orders appear with "in_process" status

6. **Why ngrok Is Not Needed**
   - Published Replit apps have public HTTPS URLs by default
   - Automatic SSL certificates are managed by Replit
   - No port forwarding or local server exposure required
   - Enterprise-grade infrastructure handles all security

#### Sync Endpoint Response Format
```json
{
  "newOrdersCreated": 10,
  "totalExternal": 150,
  "medicationsCreated": 2,
  "inventoryItemsCreated": 5,
  "message": "Synchronized: 10 new orders saved to local database, 150 total orders, 2 medications, 5 inventory items"
}
```

#### Important Notes
- All synchronization happens automatically when the endpoint is called
- Duplicate orders are removed automatically - no manual cleanup needed
- Orders are immediately ready for pharmacy workflow with "in_process" status
- The published app URL is stable and persistent across deployments