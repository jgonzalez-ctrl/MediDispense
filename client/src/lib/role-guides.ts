/**
 * Role-based onboarding guides
 * Each role has a step-by-step guide for their daily tasks
 */

export interface GuideStep {
  title: string;
  description: string;
  action?: string;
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
    welcome: "Welcome! As Pharmacy staff, you verify medications and manage NDC codes.",
    steps: [
      {
        title: "Review Medication Orders",
        description: "Check the Dashboard for medications needing NDC verification",
        action: "Look for orders without NDC codes assigned"
      },
      {
        title: "Scan or Enter NDC",
        description: "Verify medication using barcode scanner or manual NDC entry",
        action: "Click 'Scan NDC' or 'Enter NDC' on any order card"
      },
      {
        title: "Print Labels",
        description: "Labels print automatically when NDC is confirmed (if DYMO printer is connected)",
        action: "Labels include Patient ID, Name, NDC, Date, and Medication"
      },
      {
        title: "Dispense Medications",
        description: "After NDC verification, mark medications as dispensed when given to patient",
        action: "Click 'Dispense' button to complete the workflow"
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
