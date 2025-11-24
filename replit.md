# PharmDispense - Pharmaceutical Vaccine Dispensing System

## Overview
PharmDispense is a comprehensive pharmaceutical dispensing system for vaccine management in healthcare, designed to streamline pharmacy workflows from order management to dispensing. It integrates with Snowflake for prescription synchronization, utilizes a React frontend with TypeScript, an Express.js backend, and a PostgreSQL database with Drizzle ORM. Key capabilities include barcode scanning, real-time order synchronization, and a healthcare-focused design system, aiming to improve efficiency and accuracy in vaccine dispensing. The system also features an automated injection scheduling and a label printing system.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### UI/UX Decisions
The frontend, built with React 18 and TypeScript, employs Radix UI primitives and shadcn/ui components. It uses Tailwind CSS with custom variables to implement a healthcare-focused design system based on Material Design principles, prioritizing clarity and accessibility with semantic color coding and Inter typography. The application supports light/dark themes, functions as a Progressive Web App (PWA) with offline capabilities, and offers a mobile-responsive design.

### Technical Implementations
The client-side manages server state with React Query and local state with React hooks, using Wouter for routing. The server is a RESTful API developed with Express.js and TypeScript, following a layered architecture. PostgreSQL, managed by Drizzle ORM, serves as the primary database, featuring UUID primary keys, foreign key relationships, and audit fields. Barcode scanning is integrated via ZXing for real-time camera input. Automated injection scheduling follows a Day 0/30/60 protocol with in-app notifications. A label printing system for DYMO LabelWriter 450 Turbo printers is also integrated.

#### Front Desk Task Persistence (November 24, 2025)
Front Desk tasks now persist in a dedicated local PostgreSQL table (`front_desk_tasks`) instead of querying Snowflake directly on every page load. Features include: (1) Automated synchronization service runs every 10 minutes, fetching tasks from Snowflake and upserting to local database with UPSERT logic based on patientId + appointmentDate, (2) Completed tasks are preserved locally and never overwritten during sync, (3) All payment fields (copay, deductible, coinsurance, allowance, balance, amount) stored as strings for precision, (4) Full audit trail with insuranceVerified, taskCompleted, taskCompletedBy, taskCompletedAt, and snowflakeSyncedAt timestamps, (5) Manual sync endpoint (/api/front-desk/sync) for on-demand synchronization, (6) Endpoints updated to read/write from local table: GET /api/front-desk/tasks, PATCH /api/front-desk/complete-task/:taskId, PATCH /api/front-desk/verify-insurance/:taskId, GET /api/front-desk/completed-tasks.

### Feature Specifications
- **Audit Trail System**: Comprehensive logging of all medication-related actions for regulatory compliance.
- **External Data Synchronization**: Integrates with Snowflake for prescription order management via secure API key authentication. Features periodic synchronization with UPSERT operations, automatic status updates, duplicate detection (based on patientId + medicationName + similar dates), and data quality validation (mandatory patient name). Preserves local NDC assignments and appointment dates during sync.
- **B20 Diagnosis Tracking**: Automated synchronization of HIV (B20) diagnosis information from Snowflake, accessible via the Settings page for Manager/Admin roles.
- **Care Manager Patient Sync**: Manual and scheduled synchronization of BLISSCARE PROGRAM patient data from Snowflake, including visit history, diagnosis, and demographics.
- **Care Manager Dashboard Filtering**: Displays only BLISS CARES PROGRAM patients with at least one medication order with an assigned NDC code. Includes insurance expiration indicators (red for expired, yellow for expiring within 30 days). Last Administered data is cached locally to optimize dashboard load times.
- **Care Manager Action Tracking** (November 17, 2025): Dashboard now displays which patients have been worked and by whom. Two new columns show: (1) "Trabajado Por" - username of the last Care Manager who created an action for that patient, (2) "Última Acción" - timestamp and type of the last action (call made, email sent, etc.). Patient details modal includes complete action history with all comments, action types, and timestamps. Backend query performs LEFT JOIN with care_manager_actions and users tables to efficiently retrieve last action per patient.
- **Billing Module - BLISS CARES Copay** (November 20, 2025): Monthly cash-pay patient management with $150 non-cumulative monthly allowance tracking. Features Clover payment integration for processing collections and refunds, payment type categorization (copay/deductible/coinsurance), balance calculations (Balance = MAX(0, Allowance - Received), Patient Due = MAX(0, Received - Allowance)), claim status workflow management with notes and initials tracking, and full bilingual support (EN/ES). Snowflake synchronization (enhanced November 24, 2025) uses ±1 day date matching tolerance to handle claim service date variations, creates new records when claims don't match existing local records, includes diagnostic logging for unmatched claims, and features comprehensive claim retrieval using CTE claims_by_appt to fetch ALL claims regardless of transaction presence. Provider filtering updated to include 'mrestrepo10' and 'SEAN_MARCHE' for comprehensive data coverage. Excludes providers ~LAB and ~NURSE_VISITS, and insurance BLISS CARES PROGRAM from sync operations. Date parsing enhanced (November 21, 2025) to handle Date objects and JavaScript date string formats from Snowflake, preventing timestamp parsing errors.
- **AI-Powered Error Monitoring** (November 21, 2025): Automated error detection and analysis system using OpenAI integration. Monitors application errors every 60 seconds, performs intelligent analysis to identify root causes, and generates actionable recommendations. Includes deduplication to prevent redundant alerts and comprehensive error logging with AI-generated insights stored in the database.
- **Multi-Language Translation System** (November 21, 2025): Database-backed translation management supporting English and Spanish (387 translations each), with expansion capabilities for French, Portuguese, Chinese, and Arabic. Features automated translation quality review via AI (runs every 24 hours), RESTful API for translation management (GET, PATCH endpoints with ID-based updates), and translation suggestion system for continuous improvement. Integrates seamlessly with existing I18nProvider for bilingual support across all modules.
- **Front Desk Insurance Verification** (November 21, 2025): Added insurance verification checkbox for BLISS CARES PROGRAM patients. Checkbox appears only for BLISS CARES patients, shows note when signature is expired, persists verification status to database with audit logging. Automatically creates minimal order records when needed to track verification for appointments without existing orders. Features comprehensive validation (Zod schemas), secure SQL queries (parameterized with type casting), and proper date normalization between frontend and backend.
- **Front Desk Completed Tasks Module** (November 21, 2025): Task completion system for Front Desk appointments. When Front Desk staff marks a task as completed, it automatically disappears from the active tasks queue and appears in the dedicated "Tasks Completados" module. Features include: (1) Completion tracking with taskCompleted, taskCompletedBy, taskCompletedAt, taskCompletedNotes, and taskProvider fields in orders table, (2) Automatic order creation for Snowflake-sourced tasks (temp-* IDs) before marking complete to handle tasks without local persistence, (3) Completed tasks page displaying tasks grouped by provider with patient ID, appointment date, completion date, completing user, and optional notes, (4) Full bilingual support (EN/ES) with dedicated translation keys, (5) Audit logging for compliance tracking, (6) Query cache invalidation for real-time updates across both active and completed task views.
- **Dispensing Workflow**: Requires NDC assignment before dispensing to ensure data integrity.
- **Role-Based Dashboard Filtering**: Tailors displayed orders based on user roles (e.g., Front Desk, Nurse) for optimized workflow.
- **PWA and Mobile Responsiveness**: Offers offline capabilities and adaptive layouts, including a card-based dashboard for smaller screens.

### System Design Choices
The system utilizes a component-based frontend and a layered backend architecture. Database design emphasizes data integrity and auditability. External data synchronization is built for high reliability and data consistency, preventing duplicates and ensuring data quality. The platform incorporates an internal notification system.

## External Dependencies

### Database and ORM
- **PostgreSQL**: Primary database (Neon serverless PostgreSQL)
- **Drizzle ORM**: Type-safe database toolkit
- **@neondatabase/serverless**: Serverless PostgreSQL client

### External Data Sources
- **Snowflake**: Enterprise data warehouse
- **snowflake-sdk**: Official Node.js connector for Snowflake

### Payment Processing
- **Clover**: Payment processing API for cash/check collections and refunds
- Manual payment recording without card processing for billing module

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