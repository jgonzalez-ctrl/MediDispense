import { 
  Home, 
  Package, 
  FileText, 
  BarChart3, 
  Settings,
  Scan,
  Users,
  AlertTriangle,
  ChevronRight,
  Syringe,
  Shield,
  Calendar,
  BookOpen,
  HeartHandshake,
  DollarSign,
  TrendingUp,
  CheckSquare
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { hasCapability } from "@/lib/capabilities";
import { useQuery } from "@tanstack/react-query";

// Medication navigation structure
const medications = [
  { name: "Apretude", id: "apretude" },
  { name: "Cabenuva", id: "cabenuva" },
  { name: "Yeztugo", id: "yeztugo" },
  { name: "Sunlenca", id: "sunlenca" },
];

const medicationStatuses = [
  { label: "Process", path: "process", status: "in_process" },
  { label: "Ready to Schedule", path: "prepared", status: "prepared" },
  { label: "Dispensed", path: "dispensed", status: "dispensed" },
];

export function AppSidebar() {
  const [location] = useLocation();
  const { user } = useAuth();
  const canViewAudit = hasCapability(user?.role, 'viewAudit');
  
  // Check if user is admin (full access to all modules)
  const isAdmin = user?.role === 'admin';
  
  // Check if user can manage settings (admin or manager)
  const canManageSettings = user && (user.role === 'admin' || user.role === 'manager');
  
  // Check if user is care manager
  const isCareManager = user?.role === 'care_manager';
  
  // Fetch medication statistics
  const { data: medicationStats } = useQuery<Record<string, Record<string, number>>>({
    queryKey: ['/api/statistics/medications'],
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  return (
    <Sidebar data-testid="sidebar-main">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-8 h-8 bg-primary rounded-md">
            <Syringe className="h-4 w-4 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-semibold text-lg">PharmDispense</h1>
            <p className="text-xs text-muted-foreground">Dispensing System</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        {/* Dashboard Link */}
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton 
                  asChild 
                  className={location === "/" ? "bg-sidebar-accent" : ""}
                  data-testid="nav-dashboard"
                >
                  <Link href="/">
                    <Home className="h-4 w-4" />
                    <span>Dashboard</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Medication Menus */}
        <SidebarGroup>
          <SidebarGroupLabel>Medications</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {medications.map((medication) => (
                <Collapsible key={medication.id} className="group/collapsible">
                  <SidebarMenuItem>
                    <CollapsibleTrigger asChild>
                      <SidebarMenuButton data-testid={`nav-${medication.id}`}>
                        <Syringe className="h-4 w-4" />
                        <span>{medication.name}</span>
                        <ChevronRight className="ml-auto h-4 w-4 transition-transform group-data-[state=open]/collapsible:rotate-90" />
                      </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <SidebarMenuSub>
                        {medicationStatuses.map((status) => {
                          const path = `/${medication.id}/${status.path}`;
                          const count = medicationStats?.[medication.name]?.[status.status] || 0;
                          return (
                            <SidebarMenuSubItem key={status.path}>
                              <SidebarMenuSubButton 
                                asChild
                                className={location === path ? "bg-sidebar-accent" : ""}
                                data-testid={`nav-${medication.id}-${status.path}`}
                              >
                                <Link href={path}>
                                  <span>{status.label}</span>
                                  {count > 0 && (
                                    <Badge 
                                      variant="secondary" 
                                      className="ml-auto"
                                      data-testid={`badge-${medication.id}-${status.path}-count`}
                                    >
                                      {count}
                                    </Badge>
                                  )}
                                </Link>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          );
                        })}
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  </SidebarMenuItem>
                </Collapsible>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Additional Navigation */}
        <SidebarGroup>
          <SidebarGroupLabel>System</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {/* Always visible: Injection Schedules */}
              <SidebarMenuItem>
                <SidebarMenuButton 
                  asChild 
                  className={location === "/injections" ? "bg-sidebar-accent" : ""}
                  data-testid="nav-injections"
                >
                  <Link href="/injections">
                    <Calendar className="h-4 w-4" />
                    <span>Injection Schedules</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              
              {/* Only visible to care_manager: Care Manager Dashboard */}
              {isCareManager && (
                <SidebarMenuItem>
                  <SidebarMenuButton 
                    asChild 
                    className={location === "/care-manager" ? "bg-sidebar-accent" : ""}
                    data-testid="nav-care-manager"
                  >
                    <Link href="/care-manager">
                      <HeartHandshake className="h-4 w-4" />
                      <span>Care Manager</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
              
              {/* Visible to Front Desk, Manager, and Admin: Front Desk Tasks & Billing */}
              {user && (user.role === 'front_desk' || user.role === 'manager' || user.role === 'admin') && (
                <>
                  <SidebarMenuItem>
                    <SidebarMenuButton 
                      asChild 
                      className={location === "/front-desk" ? "bg-sidebar-accent" : ""}
                      data-testid="nav-front-desk"
                    >
                      <Link href="/front-desk">
                        <CheckSquare className="h-4 w-4" />
                        <span>Front Desk Tasks</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton 
                      asChild 
                      className={location === "/billing" ? "bg-sidebar-accent" : ""}
                      data-testid="nav-billing"
                    >
                      <Link href="/billing">
                        <DollarSign className="h-4 w-4" />
                        <span>Billing</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton 
                      asChild 
                      className={location === "/debt-collection" ? "bg-sidebar-accent" : ""}
                      data-testid="nav-debt-collection"
                    >
                      <Link href="/debt-collection">
                        <TrendingUp className="h-4 w-4" />
                        <span>Deudas y Cobros</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </>
              )}
              
              {/* Always visible: Role Manual */}
              <SidebarMenuItem>
                <SidebarMenuButton 
                  asChild 
                  className={location === "/role-manual" ? "bg-sidebar-accent" : ""}
                  data-testid="nav-role-manual"
                >
                  <Link href="/role-manual">
                    <BookOpen className="h-4 w-4" />
                    <span>Role Manual</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              
              {/* Visible to Admin: Inventory */}
              {isAdmin && (
                <SidebarMenuItem>
                  <SidebarMenuButton 
                    asChild 
                    className={location === "/inventory" ? "bg-sidebar-accent" : ""}
                    data-testid="nav-inventory"
                  >
                    <Link href="/inventory">
                      <Package className="h-4 w-4" />
                      <span>Inventory</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
              
              {/* Visible to Admin: Reports */}
              {isAdmin && (
                <SidebarMenuItem>
                  <SidebarMenuButton 
                    asChild 
                    className={location === "/reports" ? "bg-sidebar-accent" : ""}
                    data-testid="nav-reports"
                  >
                    <Link href="/reports">
                      <BarChart3 className="h-4 w-4" />
                      <span>Reports</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
              
              {/* Visible to admin and manager: Settings */}
              {canManageSettings && (
                <SidebarMenuItem>
                  <SidebarMenuButton 
                    asChild 
                    className={location === "/settings" ? "bg-sidebar-accent" : ""}
                    data-testid="nav-settings"
                  >
                    <Link href="/settings">
                      <Settings className="h-4 w-4" />
                      <span>Settings</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
              
              {/* Visible to Admin: Audit Logs */}
              {isAdmin && (
                <SidebarMenuItem>
                  <SidebarMenuButton 
                    asChild 
                    className={location === "/audit-logs" ? "bg-sidebar-accent" : ""}
                    data-testid="nav-audit-logs"
                  >
                    <Link href="/audit-logs">
                      <Shield className="h-4 w-4" />
                      <span>Audit Logs</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        <div className="text-xs text-muted-foreground">
          <p>Hybrid System</p>
          <p className="text-green-600">PostgreSQL + Snowflake</p>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}