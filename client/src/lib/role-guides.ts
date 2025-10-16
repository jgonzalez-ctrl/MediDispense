/**
 * Role-based onboarding guides
 * Each role has a step-by-step guide for their daily tasks
 */

export interface GuideStep {
  title: string;
  description: string;
  action?: string;
  example?: string;
  icon?: string;
}

export interface RoleGuide {
  role: string;
  welcome: string;
  steps: GuideStep[];
}

export const ROLE_GUIDES: Record<string, RoleGuide> = {
  front_desk: {
    role: "Front Desk",
    welcome: "Welcome to PharmDispense! As Front Desk staff, you help schedule appointments and manage patient information.",
    steps: [
      {
        title: "Check Dashboard",
        description: "After logging in, review the Dashboard to see all medication orders",
        action: "Look for medications that need appointment scheduling"
      },
      {
        title: "Schedule Appointments",
        description: "Find medications marked as 'Ready to Schedule' and click the calendar icon",
        action: "Select an appointment date for the patient"
      },
      {
        title: "Add Comments",
        description: "If you need to leave notes about a patient or order, use the comment feature",
        action: "Click the three dots menu on any order card and select 'Add Comment'"
      },
      {
        title: "Update Insurance",
        description: "Keep patient insurance information up to date",
        action: "Use the menu to update primary or secondary insurance details"
      }
    ]
  },
  nurse: {
    role: "Nurse",
    welcome: "Welcome! As a Nurse, you confirm medication dispensing for scheduled appointments.",
    steps: [
      {
        title: "View Scheduled Medications",
        description: "Your dashboard shows only medications with scheduled appointments",
        action: "Focus on patients with upcoming appointments"
      },
      {
        title: "Check Appointment Details",
        description: "Click on any order to see full appointment information and patient details",
        action: "Review appointment date and medication details"
      },
      {
        title: "Dispense Medication",
        description: "When a patient arrives for their appointment, confirm dispensing",
        action: "Click the 'Dispense' button to mark medication as dispensed"
      },
      {
        title: "Check Injection Schedules",
        description: "Monitor upcoming injections for long-acting medications (Apretude/Cabenuva)",
        action: "Go to System → Injection Schedules to see the injection calendar"
      }
    ]
  },
  care_manager: {
    role: "Care Manager",
    welcome: "Welcome! As a Care Manager, you coordinate patient care and monitor treatment progress.",
    steps: [
      {
        title: "Monitor Dashboard",
        description: "Review all medication orders and patient status indicators",
        action: "Look for injection status badges (Injection Due Soon / Missed Injection)"
      },
      {
        title: "Schedule Appointments",
        description: "Coordinate appointments for patients needing medication",
        action: "Use the calendar icon to set appointment dates"
      },
      {
        title: "Track Injection Schedules",
        description: "Monitor long-acting medication schedules (Day 0/30/60 protocol)",
        action: "Visit System → Injection Schedules for complete injection calendar"
      },
      {
        title: "Add Care Notes",
        description: "Document important care coordination details",
        action: "Use the comment feature to leave notes for the care team"
      }
    ]
  },
  pharmacy: {
    role: "Pharmacy",
    welcome: "Welcome to PharmDispense! As Pharmacy staff, you are responsible for verifying medications through NDC scanning and managing the dispensing workflow. This training will show you exactly how to use the system step-by-step.",
    steps: [
      {
        title: "Understanding the Dashboard",
        description: "Your Dashboard displays all medication orders. Each card shows patient information, medication name, and current status. Orders appear in different colors based on their state.",
        action: "Look for the Dashboard when you log in - it's the first screen you see",
        example: "Example: A card showing 'ANDERSON, Brian' with 'Cabenuva' means Brian Anderson needs this medication processed.",
        icon: "layout-dashboard"
      },
      {
        title: "Verifying NDC Codes",
        description: "Before dispensing, you must verify the medication's NDC (National Drug Code). This ensures the correct medication is given to the patient. You can scan a barcode or enter the code manually.",
        action: "Click the 'Scan NDC' button on an order card. The system will activate your device camera for barcode scanning",
        example: "Example: Scan the barcode on the medication vial. The system validates the 10-11 digit code automatically.",
        icon: "scan"
      },
      {
        title: "Automatic Label Printing",
        description: "When you confirm an NDC code, the system automatically prints a label on your DYMO printer (if connected). The label includes all important information for proper medication handling.",
        action: "After NDC confirmation, check your DYMO LabelWriter 450 Turbo printer for the printed label",
        example: "Example: The label will show 'Patient: Brian Anderson, ID: P001, NDC: 00173-0872-09, Medication: Cabenuva'",
        icon: "printer"
      },
      {
        title: "Dispensing Workflow",
        description: "After NDC is verified, you can dispense the medication. Click the 'Dispense' button when you physically hand the medication to the patient or nurse. This creates a complete audit trail.",
        action: "Find the 'Dispense' button (typically appears after NDC is assigned) and click it to mark as dispensed",
        example: "Example: When Brian Anderson arrives to pick up Cabenuva, you scan/verify NDC, then click 'Dispense' to complete the order.",
        icon: "package-check"
      },
      {
        title: "Monitoring System Status",
        description: "The top of your Dashboard shows real-time statistics: Total Medications, NDC Verified count, and medication breakdowns. Use this to track your daily progress.",
        action: "Check the statistics cards daily to see how many medications need NDC verification",
        example: "Example: '8/10 Medications with NDC' means 8 out of 10 medications have been verified - 2 still need your attention.",
        icon: "activity"
      }
    ]
  },
  manager: {
    role: "Manager",
    welcome: "Welcome! As a Manager, you oversee operations and manage team members.",
    steps: [
      {
        title: "Monitor Dashboard Statistics",
        description: "Review medication statistics and NDC verification status",
        action: "Check the stats cards at the top of the Dashboard"
      },
      {
        title: "Manage Users",
        description: "Create and manage user accounts for your team",
        action: "Go to System → Settings → Users to manage team members"
      },
      {
        title: "Review Injection Schedules",
        description: "Monitor upcoming injections and no-show alerts",
        action: "Visit System → Injection Schedules for complete overview"
      },
      {
        title: "Sync External Data",
        description: "Synchronize prescription orders from Snowflake database",
        action: "Use the 'Sync Snowflake' button on the Dashboard (requires credentials)"
      }
    ]
  },
  admin: {
    role: "Admin",
    welcome: "Welcome! As an Administrator, you have full system access and control.",
    steps: [
      {
        title: "System Overview",
        description: "Access all system features and monitor overall operations",
        action: "Review Dashboard for complete medication and patient status"
      },
      {
        title: "User Management",
        description: "Create, edit, and manage all user accounts and roles",
        action: "Go to System → Settings → Users for full user control"
      },
      {
        title: "Training Management",
        description: "Assign and track mandatory training for team members",
        action: "Access System → Training to manage training assignments"
      },
      {
        title: "External Integrations",
        description: "Manage Snowflake synchronization and external data sources",
        action: "Configure and sync prescription data from external systems"
      }
    ]
  }
};

export function getRoleGuide(role: string): RoleGuide | null {
  return ROLE_GUIDES[role] || null;
}
