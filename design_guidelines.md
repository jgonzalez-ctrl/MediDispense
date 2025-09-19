# Pharmaceutical Dispensing System Design Guidelines

## Design Approach
**Utility-Focused Design System Approach** - Following Material Design principles with healthcare-specific adaptations. This is a mission-critical application where efficiency, accuracy, and learnability are paramount for pharmaceutical professionals.

## Core Design Elements

### A. Color Palette
**Primary Colors:**
- Primary Blue: 210 85% 45% (trust, medical professionalism)
- Success Green: 142 76% 36% (completed orders, valid scans)
- Warning Amber: 43 96% 56% (pending actions, low stock)
- Error Red: 0 84% 60% (invalid scans, critical alerts)

**Background & Neutral:**
- Light mode: 0 0% 98% (clean medical environment)
- Dark mode: 222 84% 5% (reduced eye strain for long shifts)
- Card backgrounds: Light 0 0% 100%, Dark 222 84% 8%

### B. Typography
**Primary Font:** Inter (Google Fonts) - excellent readability for medical data
- Headers: 600-700 weight, sizes 24px-32px
- Body text: 400-500 weight, 14px-16px
- Data/codes: 500 weight, monospace for NDC codes
- Critical info: 600 weight for dosages, patient names

### C. Layout System
**Tailwind Spacing Units:** Consistent use of 2, 4, 6, 8, 12, 16
- Card padding: p-6
- Section spacing: space-y-8
- Button spacing: px-4 py-2
- Grid gaps: gap-6

### D. Component Library

**Core Components:**
- **Order Cards:** Clean white/dark cards with clear hierarchy - patient name, vaccine type, NDC, refill count
- **Scan Interface:** Large, prominent camera view with overlay guides for NDC scanning
- **Status Indicators:** Color-coded pills showing order status (Pending, Scanning, Prepared, Delivered)
- **Data Tables:** Sortable, filterable lists with pagination for order management
- **Action Buttons:** Primary for critical actions (Scan, Prepare), secondary for navigation
- **Alert System:** Toast notifications for scan results, system messages

**Navigation:**
- **Primary Sidebar:** Dashboard, Active Orders, Inventory, Reports, Settings
- **Top Bar:** User profile, notifications, search functionality
- **Breadcrumbs:** Clear navigation path for multi-step processes

**Forms & Inputs:**
- **Search Bar:** Prominent search for patient/order lookup
- **Dropdown Filters:** Status, date range, vaccine type filtering
- **Input Fields:** Clean, accessible form inputs with clear labels

**Data Displays:**
- **Order Summary Cards:** Key information at a glance
- **Detailed Order View:** Expandable sections for complete order information
- **Inventory Status:** Visual indicators for stock levels
- **Scan History:** Chronological list of scanning activities

**Overlays:**
- **Scanner Modal:** Full-screen camera interface with NDC detection
- **Order Details Modal:** Comprehensive order information popup
- **Confirmation Dialogs:** Critical action confirmations

### E. Visual Hierarchy & Interactions

**Priority System:**
1. **Critical Actions:** Scan vaccine, prepare order (high contrast, prominent positioning)
2. **Patient Safety:** Clear display of patient name, vaccine type, dosage
3. **System Status:** Connection status, scan results, order completion

**Scan Interface:**
- Large viewfinder with NDC code overlay guides
- Real-time feedback for successful/failed scans
- Clear instructions and visual cues

**Order Management:**
- Status-driven color coding throughout interface
- Clear progression indicators for multi-step processes
- Prominent refill counters and remaining quantities

**Accessibility:**
- High contrast ratios for all text
- Large touch targets (minimum 44px)
- Clear focus indicators for keyboard navigation
- Screen reader friendly labels and descriptions

This design prioritizes pharmaceutical workflow efficiency while maintaining the precision and clarity required for patient safety in vaccine dispensing operations.