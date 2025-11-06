import type { Request, Response, NextFunction } from "express";
import { storage } from "./storage";
import { USER_ROLE, type UserRole } from "@shared/schema";

// Capability matrix: defines what each role can do
export const CAPABILITIES = {
  // Front Desk: view prepared orders, set appointments, add comments
  [USER_ROLE.FRONT_DESK]: {
    viewOrders: ['prepared'],
    setAppointment: true,
    addComment: true,
    editInsurance: false,
    setDispenseDate: false,
    addNdc: false,
    dispense: false,
    viewAudit: false,
    manageUsers: false,
    deleteOrder: false,
  },
  // Nurse: set dispense dates and dispense medications (only see prepared orders, dispensed disappear)
  [USER_ROLE.NURSE]: {
    viewOrders: ['prepared'],
    setAppointment: false,
    addComment: true,
    editInsurance: false,
    setDispenseDate: true,
    addNdc: false,
    dispense: true,
    viewAudit: false,
    manageUsers: false,
    deleteOrder: false,
  },
  // Care Manager: view patients without insurance or with BLISS CARES
  [USER_ROLE.CARE_MANAGER]: {
    viewOrders: 'uninsured', // special filter
    setAppointment: true,
    addComment: true,
    editInsurance: true,
    setDispenseDate: false,
    addNdc: false,
    dispense: false,
    viewAudit: false,
    manageUsers: false,
    deleteOrder: false,
  },
  // Pharmacy: full medication management
  [USER_ROLE.PHARMACY]: {
    viewOrders: ['pending', 'in_process', 'prepared', 'dispensed'],
    setAppointment: true,
    addComment: true,
    editInsurance: true,
    setDispenseDate: true,
    addNdc: true,
    dispense: true,
    viewAudit: false,
    manageUsers: false,
    deleteOrder: false,
  },
  // Manager: everything + audit
  [USER_ROLE.MANAGER]: {
    viewOrders: 'all',
    setAppointment: true,
    addComment: true,
    editInsurance: true,
    setDispenseDate: true,
    addNdc: true,
    dispense: true,
    viewAudit: true,
    manageUsers: true,
    deleteOrder: true,
  },
  // Admin: full access
  [USER_ROLE.ADMIN]: {
    viewOrders: 'all',
    setAppointment: true,
    addComment: true,
    editInsurance: true,
    setDispenseDate: true,
    addNdc: true,
    dispense: true,
    viewAudit: true,
    manageUsers: true,
    deleteOrder: true,
  },
} as const;

// Middleware: require authentication
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Authentication required" });
  }
  
  // Verify user still exists and is active
  const user = await storage.getUser(req.session.userId);
  if (!user || !user.isActive) {
    req.session.destroy(() => {});
    return res.status(401).json({ error: "User not found or inactive" });
  }
  
  // Attach user to request for downstream use
  (req as any).user = user;
  next();
}

// Middleware: require API key for external integrations (Snowflake, webhooks)
export async function requireApiKey(req: Request, res: Response, next: NextFunction) {
  const apiKey = req.headers['x-api-key'] || req.headers['authorization']?.replace('Bearer ', '');
  
  if (!apiKey) {
    return res.status(401).json({ error: "API key required. Provide X-API-Key header or Authorization: Bearer <key>" });
  }
  
  // Verify API key against environment variable (must be set in production)
  const validApiKey = process.env.SYNC_API_KEY;
  
  if (!validApiKey) {
    console.error("SYNC_API_KEY environment variable is not configured");
    return res.status(500).json({ error: "API key authentication not configured on server" });
  }
  
  if (apiKey !== validApiKey) {
    return res.status(403).json({ error: "Invalid API key" });
  }
  
  next();
}

// Middleware: require specific role(s)
export function requireRole(...allowedRoles: UserRole[]) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user;
    
    if (!user) {
      return res.status(401).json({ error: "Authentication required" });
    }
    
    if (!allowedRoles.includes(user.role)) {
      return res.status(403).json({ 
        error: "Insufficient permissions",
        requiredRoles: allowedRoles,
        userRole: user.role
      });
    }
    
    next();
  };
}

// Middleware: require specific capability
export function requireCapability(capability: keyof typeof CAPABILITIES[UserRole]) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user;
    
    if (!user) {
      return res.status(401).json({ error: "Authentication required" });
    }
    
    const userCapabilities = CAPABILITIES[user.role as UserRole];
    
    // Explicitly check for boolean true to avoid truthy values bypassing authorization
    if (!userCapabilities || userCapabilities[capability] !== true) {
      return res.status(403).json({ 
        error: "Insufficient permissions",
        capability: capability,
        userRole: user.role
      });
    }
    
    next();
  };
}

// Helper: check if user has capability
export function hasCapability(userRole: UserRole, capability: keyof typeof CAPABILITIES[UserRole]): boolean {
  const capabilities = CAPABILITIES[userRole];
  return capabilities ? !!capabilities[capability] : false;
}

// Helper: get allowed order statuses for role
export function getAllowedStatuses(userRole: UserRole): readonly string[] | 'uninsured' | 'all' {
  const capabilities = CAPABILITIES[userRole];
  if (!capabilities) return [];
  return capabilities.viewOrders;
}
