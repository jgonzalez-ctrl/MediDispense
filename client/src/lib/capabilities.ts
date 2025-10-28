export type UserRole = "front_desk" | "nurse" | "care_manager" | "pharmacy" | "manager" | "admin";

export const CAPABILITIES = {
  front_desk: {
    viewOrders: ['prepared'],
    setAppointment: true,
    addComment: true,
    editInsurance: false,
    setDispenseDate: false,
    addNdc: false,
    dispense: false,
    viewAudit: false,
    manageUsers: false,
    editOrder: false,
    deleteOrder: false,
  },
  nurse: {
    viewOrders: ['prepared'],
    setAppointment: false,
    addComment: true,
    editInsurance: false,
    setDispenseDate: true,
    addNdc: false,
    dispense: true,
    viewAudit: false,
    manageUsers: false,
    editOrder: false,
    deleteOrder: false,
  },
  care_manager: {
    viewOrders: 'uninsured' as const,
    setAppointment: true,
    addComment: true,
    editInsurance: true,
    setDispenseDate: false,
    addNdc: false,
    dispense: false,
    viewAudit: false,
    manageUsers: false,
    editOrder: false,
    deleteOrder: false,
  },
  pharmacy: {
    viewOrders: ['pending', 'scanning', 'prepared', 'dispensed'],
    setAppointment: true,
    addComment: true,
    editInsurance: true,
    setDispenseDate: true,
    addNdc: true,
    dispense: true,
    viewAudit: false,
    manageUsers: false,
    editOrder: true,
    deleteOrder: true,
  },
  manager: {
    viewOrders: 'all' as const,
    setAppointment: true,
    addComment: true,
    editInsurance: true,
    setDispenseDate: true,
    addNdc: true,
    dispense: true,
    viewAudit: true,
    manageUsers: true,
    editOrder: true,
    deleteOrder: true,
  },
  admin: {
    viewOrders: 'all' as const,
    setAppointment: true,
    addComment: true,
    editInsurance: true,
    setDispenseDate: true,
    addNdc: true,
    dispense: true,
    viewAudit: true,
    manageUsers: true,
    editOrder: true,
    deleteOrder: true,
  },
} as const;

export function hasCapability(
  userRole: UserRole | undefined,
  capability: keyof typeof CAPABILITIES.admin
): boolean {
  if (!userRole) return false;
  const capabilities = CAPABILITIES[userRole];
  return capabilities ? !!capabilities[capability] : false;
}

export function canSyncSnowflake(userRole: UserRole | undefined): boolean {
  // Only pharmacy, manager, and admin can sync Snowflake
  return userRole === 'pharmacy' || userRole === 'manager' || userRole === 'admin';
}
