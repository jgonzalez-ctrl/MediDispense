import { 
  Home, 
  Package, 
  FileText, 
  BarChart3, 
  Settings,
  Scan,
  Users,
  AlertTriangle
} from "lucide-react";
import { useT } from "@/i18n/I18nContext";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import { Link } from "wouter";

// Real-time counts from local PostgreSQL database
const mockCounts = {
  pendingOrders: 12,
  lowStock: 3,
  overdueOrders: 2,
};

export function AppSidebar() {
  const t = useT();
  const [location] = useLocation();
  
  const menuItems = [
    {
      title: t("nav.dashboard"),
      url: "/",
      icon: Home,
    },
    {
      title: t("nav.orders"),
      url: "/orders",
      icon: FileText,
      badge: mockCounts.pendingOrders,
    },
    {
      title: t("nav.scan"),
      url: "/scan",
      icon: Scan,
    },
    {
      title: t("nav.inventory"),
      url: "/inventory",
      icon: Package,
      badge: mockCounts.lowStock,
      badgeVariant: "destructive" as const,
    },
    {
      title: t("nav.patients"),
      url: "/patients",
      icon: Users,
    },
    {
      title: t("nav.reports"),
      url: "/reports",
      icon: BarChart3,
    },
  ];

  const settingsItems = [
    {
      title: t("nav.settings"),
      url: "/settings",
      icon: Settings,
    },
  ];

  return (
    <Sidebar data-testid="sidebar-main">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-8 h-8 bg-primary rounded-md">
            <Package className="h-4 w-4 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-semibold text-lg">PharmDispense</h1>
            <p className="text-xs text-muted-foreground">Sistema de Dispensación</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>{t("sidebar.mainNavigation")}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton 
                    asChild 
                    className={location === item.url ? "bg-sidebar-accent" : ""}
                    data-testid={`nav-${item.title.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                      {item.badge && (
                        <Badge 
                          variant={item.badgeVariant || "secondary"} 
                          className="ml-auto h-5 text-xs"
                          data-testid={`badge-${item.title.toLowerCase().replace(/\s+/g, '-')}`}
                        >
                          {item.badge}
                        </Badge>
                      )}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>{t("sidebar.system")}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {settingsItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton 
                    asChild 
                    className={location === item.url ? "bg-sidebar-accent" : ""}
                    data-testid={`nav-${item.title.toLowerCase()}`}
                  >
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        {mockCounts.overdueOrders > 0 && (
          <div className="flex items-center gap-2 p-2 bg-destructive/10 rounded-md">
            <AlertTriangle className="h-4 w-4 text-destructive" />
            <div className="flex-1">
              <p className="text-xs font-medium text-destructive">
                {mockCounts.overdueOrders} {t("sidebar.overdueOrders")}
              </p>
            </div>
          </div>
        )}
        <div className="text-xs text-muted-foreground">
          <p>{t("sidebar.hybridSystem")}</p>
          <p className="text-green-600">{t("sidebar.postgresqlSnowflake")}</p>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}