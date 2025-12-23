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
  CheckSquare,
  CheckCircle,
  Upload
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
import { useT } from "@/i18n/I18nContext";

type Module = {
  id: string;
  name: string;
  displayName: string;
  description: string;
  isActive: boolean;
};

export function AppSidebar() {
  const t = useT();
  const [location] = useLocation();
  const { user } = useAuth();
  const canViewAudit = hasCapability(user?.role, 'viewAudit');
  
  // Check if user is admin (full access to all modules)
  const isAdmin = user?.role === 'admin';
  
  // Check if user can manage settings (admin or manager)
  const canManageSettings = user && (user.role === 'admin' || user.role === 'manager');
  
  // Check if user is care manager
  const isCareManager = user?.role === 'care_manager';
  
  // Fetch user's assigned modules
  const { data: userModules = [] } = useQuery<Module[]>({
    queryKey: ['/api/users', user?.id, 'modules'],
    enabled: !!user?.id,
  });
  
  // Helper function to check if user has access to a module
  const hasModuleAccess = (moduleName: string): boolean => {
    // Admins have access to everything
    if (isAdmin) return true;
    // Check if user has this specific module assigned
    return userModules.some((module) => module.name === moduleName);
  };
  
  // Fetch medication statistics
  const { data: medicationStats } = useQuery<Record<string, Record<string, number>>>({
    queryKey: ['/api/statistics/medications'],
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  // Medication navigation structure
  const medications = [
    { name: t("nav.apretude"), id: "apretude" },
    { name: t("nav.cabenuva"), id: "cabenuva" },
    { name: t("nav.yeztugo"), id: "yeztugo" },
    { name: t("nav.sunlenca"), id: "sunlenca" },
  ];

  const medicationStatuses = [
    { label: t("nav.process"), path: "process", status: "in_process" },
    { label: t("nav.readyToSchedule"), path: "prepared", status: "prepared" },
    { label: t("nav.dispensed"), path: "dispensed", status: "dispensed" },
  ];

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
        {/* Dashboard Link - Module: dashboard */}
        {hasModuleAccess('dashboard') && (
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
                      <span>{t("nav.dashboard")}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {/* Medication Menus - Module: dispensing */}
        {hasModuleAccess('dispensing') && (
          <SidebarGroup>
            <SidebarGroupLabel>{t("nav.medications")}</SidebarGroupLabel>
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
        )}

        {/* Additional Navigation */}
        <SidebarGroup>
          <SidebarGroupLabel>{t("nav.system")}</SidebarGroupLabel>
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
                    <span>{t("nav.injectionSchedules")}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              
              {/* Only visible to care_manager: Care Manager Dashboard */}
              {hasModuleAccess('care_manager') && (
                <SidebarMenuItem>
                  <SidebarMenuButton 
                    asChild 
                    className={location === "/care-manager" ? "bg-sidebar-accent" : ""}
                    data-testid="nav-care-manager"
                  >
                    <Link href="/care-manager">
                      <HeartHandshake className="h-4 w-4" />
                      <span>{t("nav.careManager")}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
              
              {/* Front Desk Tasks - Module: front_desk */}
              {hasModuleAccess('front_desk') && (
                <>
                  <SidebarMenuItem>
                    <SidebarMenuButton 
                      asChild 
                      className={location === "/front-desk" ? "bg-sidebar-accent" : ""}
                      data-testid="nav-front-desk"
                    >
                      <Link href="/front-desk">
                        <CheckSquare className="h-4 w-4" />
                        <span>{t("nav.frontDeskTasks")}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton 
                      asChild 
                      className={location === "/reschedule" ? "bg-sidebar-accent" : ""}
                      data-testid="nav-reschedule"
                    >
                      <Link href="/reschedule">
                        <Calendar className="h-4 w-4" />
                        <span>Reschedule</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </>
              )}
              
              {/* Billing - Module: billing */}
              {hasModuleAccess('billing') && (
                <>
                  <SidebarMenuItem>
                    <SidebarMenuButton 
                      asChild 
                      className={location === "/front-desk/completed" ? "bg-sidebar-accent" : ""}
                      data-testid="nav-completed-tasks"
                    >
                      <Link href="/front-desk/completed">
                        <CheckCircle className="h-4 w-4" />
                        <span>{t("nav.completedTasks")}</span>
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
                        <span>{t("nav.billing")}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  {(user && (user.role === 'admin' || user.role === 'manager')) && (
                    <SidebarMenuItem>
                      <SidebarMenuButton 
                        asChild 
                        className={location === "/billing/import" ? "bg-sidebar-accent" : ""}
                        data-testid="nav-billing-import"
                      >
                        <Link href="/billing/import">
                          <Upload className="h-4 w-4" />
                          <span>Importar Billing</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )}
                  <SidebarMenuItem>
                    <SidebarMenuButton 
                      asChild 
                      className={location === "/debt-collection" ? "bg-sidebar-accent" : ""}
                      data-testid="nav-debt-collection"
                    >
                      <Link href="/debt-collection">
                        <TrendingUp className="h-4 w-4" />
                        <span>{t("nav.debtCollection")}</span>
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
                    <span>{t("nav.roleManual")}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              
              {/* Inventory - Module: inventory */}
              {hasModuleAccess('inventory') && (
                <SidebarMenuItem>
                  <SidebarMenuButton 
                    asChild 
                    className={location === "/inventory" ? "bg-sidebar-accent" : ""}
                    data-testid="nav-inventory"
                  >
                    <Link href="/inventory">
                      <Package className="h-4 w-4" />
                      <span>{t("nav.inventory")}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
              
              {/* Reports - Module: reports */}
              {hasModuleAccess('reports') && (
                <SidebarMenuItem>
                  <SidebarMenuButton 
                    asChild 
                    className={location === "/reports" ? "bg-sidebar-accent" : ""}
                    data-testid="nav-reports"
                  >
                    <Link href="/reports">
                      <BarChart3 className="h-4 w-4" />
                      <span>{t("nav.reports")}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
              
              {/* Settings - Module: settings */}
              {hasModuleAccess('settings') && (
                <SidebarMenuItem>
                  <SidebarMenuButton 
                    asChild 
                    className={location === "/settings" ? "bg-sidebar-accent" : ""}
                    data-testid="nav-settings"
                  >
                    <Link href="/settings">
                      <Settings className="h-4 w-4" />
                      <span>{t("nav.settings")}</span>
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
                      <span>{t("nav.auditLogs")}</span>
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
          <p>{t("nav.hybridSystem")}</p>
          <p className="text-green-600">{t("nav.postgresSnowflake")}</p>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}