# PharmDispense - Pharmaceutical Vaccine Dispensing System

## Overview

PharmDispense is a comprehensive pharmaceutical dispensing system specifically designed for vaccine management in healthcare environments. The application provides a complete workflow for pharmacists to manage vaccine orders, perform NDC (National Drug Code) scanning for verification, and track dispensing activities. The system integrates with Snowflake databases to sync prescription orders and maintains local storage for operational efficiency.

The platform features a modern React-based frontend with TypeScript, Express.js backend, and PostgreSQL database with Drizzle ORM. It includes barcode scanning capabilities, real-time order synchronization, and a healthcare-focused design system optimized for mission-critical pharmaceutical operations.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side application is built with React 18 and TypeScript, utilizing a component-based architecture with functional components and hooks. The UI framework leverages Radix UI primitives with shadcn/ui components for consistency and accessibility. State management is handled through React Query (TanStack Query) for server state and React hooks for local state. The application uses Wouter for lightweight client-side routing and supports both light and dark themes through a custom theme provider. The dashboard displays real-time injection status badges for patients with upcoming or missed injections, providing immediate visibility into critical patient care needs.

### Backend Architecture
The server follows a RESTful API design pattern built on Express.js with TypeScript. The application uses a layered architecture separating concerns between routes, business logic, and data access. The storage layer implements an interface-based approach allowing for flexible data source management. Session handling and middleware are configured for secure API operations with proper error handling and logging.

### Database Design
The application uses PostgreSQL as the primary database with Drizzle ORM for type-safe database operations. The schema includes three main entities: users for authentication, orders for managing vaccine prescriptions, and scan_logs for tracking NDC verification activities. The database design supports UUID primary keys, proper foreign key relationships, and includes comprehensive audit fields for tracking operational activities.

### Audit Trail System
The system maintains detailed audit trails for all medication-related actions. Each order tracks: who assigned the NDC (ndcAssignedBy), who scheduled the appointment (appointmentAssignedBy), who confirmed the appointment (appointmentConfirmedBy), who dispensed the medication (dispensedBy), and who added comments (commentAuthorId). The Order Details modal displays a complete Activity History showing all actions performed on an order with timestamps, enabling full operational transparency and regulatory compliance. The dispensing process automatically captures the dispense date and dispensing user when the order status changes to dispensed.

### Barcode Scanning Integration
NDC barcode scanning is implemented using the ZXing library (@zxing/browser and @zxing/library) providing cross-platform barcode reading capabilities. The scanning component supports real-time camera input with overlay guides and validation against expected NDC codes. The system logs all scan attempts for audit purposes and provides immediate feedback for valid/invalid scans.

### External Data Synchronization
The application integrates with Snowflake databases for prescription order management using the snowflake-sdk. The system implements periodic synchronization with intelligent UPSERT operations to prevent data duplication. When syncing, existing orders are updated with fresh Snowflake data while new orders are inserted. The medication synchronization uses consistent NDC mapping to avoid creating duplicate medications with different NDC codes on subsequent syncs. Hash-based NDC generation for unknown medications ensures the same medication always receives the same NDC code. This architecture allows unlimited re-synchronization without data duplication concerns. 

**Data Quality Validation**: The sync process includes mandatory patient name validation - orders from Snowflake must have both firstName and lastName populated to be accepted into the local database. Orders missing patient names are automatically rejected during synchronization with detailed logging for audit purposes. The system provides administrative cleanup tools to remove any existing orders without patient names, ensuring data integrity and preventing untraceable medication orders.

### Injection Scheduling and Notifications
The system implements automated injection scheduling for long-acting medications (Apretude/Cabenuva) following a Day 0/30/60-day protocol. The notification service runs hourly to create in-app notifications for: 7-day advance reminders to patients and clinical teams, same-day reminders to patients, and no-show alerts to clinical staff when appointments are missed. Notifications are displayed within the platform's Injection Schedules page and as visual badges on the main dashboard, eliminating the need for external SMS or email services. The dashboard displays "Injection Due Soon" badges in blue for patients with upcoming injections within 30 days, and "Missed Injection" badges in red for patients who did not show up for scheduled injections. The service tracks notification status (sent/pending/failed) and prevents duplicate sends through schedule-based deduplication. Clinical staff (nurses, care managers) can check-in patients, mark injections as administered, and handle recovery workflows for missed appointments directly through the web interface.

### Dispensing Workflow
The medication dispensing workflow requires NDC assignment before dispensing. When a user (pharmacy or nurse role) attempts to dispense an order, the system validates that an NDC code is already assigned to that order. If no NDC is present, the system displays a clear error message instructing the user to assign an NDC first through the NDC capture or scanning process. Once an NDC is assigned, dispensing proceeds automatically without additional prompts, reducing friction in the clinical workflow while maintaining data integrity and audit trail requirements.

### Role-Based Dashboard Filtering
The Dashboard implements intelligent role-based filtering to ensure each user type sees only relevant orders. The Front Desk role has restricted visibility and can only view orders that meet specific criteria: orders with status "prepared" (displayed as "Ready to Schedule" with green badge) OR orders that have comments (displayed with red "WITH COMMENTS" badge), BUT excludes any orders that already have an appointment scheduled (appointmentDate is set). This filtering ensures front desk staff focus exclusively on scheduling NEW appointments for prepared medications and addressing orders that require attention through comments, while preventing them from seeing orders that already have appointments scheduled. Nurse role filtering restricts visibility to only orders with scheduled appointments (appointmentDate not null), enabling nurses to focus on patient care and injection administration. Other roles (pharmacy, manager, admin, care_manager) have unrestricted access to all orders.

### Label Printing System
The system includes automatic label printing for DYMO LabelWriter 450 Turbo printers. When a medication's NDC is confirmed, the system automatically prints a label containing patient ID, patient name, NDC code, confirmation date, and medication name. The printing system uses the DYMO Connect Framework that communicates with a local web service (https://localhost:41951). The service detects available DYMO printers, generates label previews, and handles automatic printing. Users must install DYMO Connect software on their workstation for the feature to function. The label format uses 30252 Address Labels (1-1/8" x 3-1/2") in landscape orientation. If the printer is unavailable, the system continues to function normally but displays warnings about printing capability. See DYMO_PRINTING_SETUP.md for detailed setup instructions.

### Design System and Styling
The UI implements a healthcare-focused design system using Tailwind CSS with custom CSS variables for theming. The design follows Material Design principles adapted for medical environments, emphasizing clarity, efficiency, and accessibility. Color schemes are specifically chosen for medical contexts with semantic color coding for order statuses, alerts, and actions. Typography uses Inter font for optimal readability of medical data and NDC codes.

### Progressive Web App (PWA) and Mobile Responsiveness
The application is implemented as a Progressive Web App with full offline capabilities and mobile-responsive design. The PWA manifest (client/public/manifest.json) defines app metadata, icons (192x192 and 512x512 maskable), and display preferences for mobile installation. A service worker (client/public/service-worker.js) enables offline caching of static assets including HTML, CSS, JavaScript, and fonts. The service worker implements a cache-first strategy for performance while falling back to network for dynamic content.

**Mobile-Responsive UI**: The application features adaptive layouts optimized for mobile devices and tablets with a 1024px breakpoint (managed via useIsMobile hook). On mobile/tablet screens including iPads (any device with width < 1024px), the Dashboard switches from table view to a card-based layout using the MobileOrderCard component with enhanced typography, larger text, and improved spacing for better readability. The sidebar automatically collapses on mobile devices to maximize screen space. All modals (OrderDetailsModal, PhotoCaptureModal, PatientIDCardModal, BarcodeScanner) are optimized for mobile with responsive sizing, stacked button layouts, and adjusted typography. The barcode scanner adjusts scan box size and camera resolution based on screen width for optimal mobile performance.

**Installation and Offline Support**: Users can install PharmDispense as a standalone mobile app on iOS and Android devices via browser installation prompts. Once installed, the app functions offline for cached pages and displays a custom app icon on the home screen. PWA meta tags in index.html enable mobile web app capabilities including theme color (#3a6d8c), viewport configuration, and Apple-specific meta tags for iOS installation.

### Development and Build Configuration
The project uses Vite for fast development builds and hot module replacement. TypeScript configuration supports path mapping for clean imports and includes shared type definitions between frontend and backend. The build process uses esbuild for production optimization and includes development-specific tooling for Replit environment integration. Service worker registration occurs automatically in production mode via registerSW.ts.

## External Dependencies

### Database and ORM
- **PostgreSQL**: Primary database using Neon serverless PostgreSQL for scalable data storage
- **Drizzle ORM**: Type-safe database toolkit with migrations support via drizzle-kit
- **@neondatabase/serverless**: Serverless PostgreSQL client with WebSocket support

### External Data Sources
- **Snowflake**: Enterprise data warehouse integration for prescription order synchronization
- **snowflake-sdk**: Official Snowflake connector for Node.js applications

### Frontend Libraries
- **React Query (@tanstack/react-query)**: Server state management and caching
- **Radix UI**: Unstyled, accessible UI primitives for component foundation
- **shadcn/ui**: Pre-styled component library built on Radix UI
- **Wouter**: Minimalist routing library for React applications
- **Tailwind CSS**: Utility-first CSS framework with custom healthcare theming

### Barcode and Scanning
- **@zxing/browser**: Browser-based barcode scanning capabilities
- **@zxing/library**: Core ZXing barcode reading library
- **html5-qrcode**: HTML5 QR code and barcode scanner integration

### Development Tools
- **Vite**: Modern build tool with fast development server
- **TypeScript**: Type-safe JavaScript development
- **ESBuild**: Fast JavaScript bundler for production builds
- **Replit Integration**: Development environment specific tooling and plugins

### Authentication and Security
- **connect-pg-simple**: PostgreSQL session store for Express sessions
- **Session Management**: Built-in Express session handling for user authentication

### Validation and Forms
- **Zod**: TypeScript-first schema validation library
- **React Hook Form**: Performant forms with easy validation
- **@hookform/resolvers**: Validation resolvers for React Hook Form

### Utility Libraries
- **date-fns**: Modern JavaScript date utility library
- **clsx**: Conditional className utility
- **class-variance-authority**: Utility for creating variant-based component APIs