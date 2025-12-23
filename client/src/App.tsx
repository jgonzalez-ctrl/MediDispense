import { useState, useEffect } from "react";
import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { I18nProvider, useT } from "@/i18n/I18nContext";
import { LanguageSelector } from "@/components/LanguageSelector";
import { useAuth } from "@/hooks/useAuth";
import { ChevronDown, Bell, LogOut, Moon, Sun, Globe } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import Dashboard from "@/pages/Dashboard";
import Inventory from "@/pages/Inventory";
import Reports from "@/pages/Reports";
import NotFound from "@/pages/NotFound";
import MedicationView from "@/pages/MedicationView";
import Login from "@/pages/Login";
import AuditLogs from "@/pages/AuditLogs";
import InjectionSchedules from "@/pages/InjectionSchedules";
import RoleManual from "@/pages/RoleManual";
import Settings from "@/pages/Settings";
import Training from "@/pages/Training";
import CareManagerDashboard from "@/pages/CareManagerDashboard";
import BillingPage from "@/pages/BillingPage";
import BillingImportPage from "@/pages/BillingImportPage";
import DebtCollectionPage from "@/pages/DebtCollectionPage";
import TaskFrontDeskPage from "@/pages/TaskFrontDeskPage";
import TasksCompletadosPage from "@/pages/TasksCompletadosPage";
import ReschedulePage from "@/pages/ReschedulePage";
import { NotificationCenter, NotificationBadge } from "@/components/NotificationCenter";
import { Loader2 } from "lucide-react";

function DashboardRoute() {
  const { user } = useAuth();
  
  // Care Manager users see their specialized dashboard as the main page
  if (user?.role === 'care_manager') {
    return <CareManagerDashboard />;
  }
  
  return <Dashboard />;
}

function ProtectedRouter() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const [location, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      setLocation("/login");
    }
  }, [isLoading, isAuthenticated, setLocation]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <Switch>
      <Route path="/" component={DashboardRoute} />
      <Route path="/injections" component={InjectionSchedules} />
      <Route path="/inventory" component={Inventory} />
      <Route path="/reports" component={Reports} />
      <Route path="/billing/import" component={BillingImportPage} />
      <Route path="/billing" component={BillingPage} />
      <Route path="/debt-collection" component={DebtCollectionPage} />
      <Route path="/front-desk/completed" component={TasksCompletadosPage} />
      <Route path="/front-desk" component={TaskFrontDeskPage} />
      <Route path="/reschedule" component={ReschedulePage} />
      <Route path="/care-manager" component={CareManagerDashboard} />
      <Route path="/role-manual" component={RoleManual} />
      <Route path="/audit-logs" component={AuditLogs} />
      <Route path="/settings" component={Settings} />
      <Route path="/training" component={Training} />
      <Route path="/:medication/:status" component={MedicationView} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AppContent() {
  const [isNotificationCenterOpen, setIsNotificationCenterOpen] = useState(false);
  const [location, setLocation] = useLocation();
  const { isAuthenticated, isLoading, logout, user } = useAuth();
  const t = useT();
  const { theme, setTheme } = useTheme();
  
  // Check for pending training
  const { data: pendingTraining } = useQuery<any>({
    queryKey: ['/api/training/pending'],
    enabled: isAuthenticated && !isLoading,
  });
  
  const style = {
    "--sidebar-width": "20rem",
    "--sidebar-width-icon": "4rem",
  };
  
  // Detect if mobile and set sidebar to collapsed by default on mobile
  const [isMobileView, setIsMobileView] = useState(false);
  
  useEffect(() => {
    const checkMobile = () => {
      setIsMobileView(window.innerWidth < 1024);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const isLoginPage = location === "/login";
  const isTrainingPage = location === "/training";

  useEffect(() => {
    if (isLoading) return;
    
    if (isLoginPage && isAuthenticated) {
      // Check if user has pending training, redirect to training page
      if (pendingTraining) {
        setLocation("/training");
      } else {
        setLocation("/");
      }
    } else if (!isLoginPage && !isAuthenticated) {
      setLocation("/login");
    } else if (isAuthenticated && pendingTraining && !isTrainingPage) {
      // Redirect to training if pending and not already on training page
      setLocation("/training");
    }
  }, [isLoading, isLoginPage, isAuthenticated, setLocation, pendingTraining, isTrainingPage]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (isLoginPage && isAuthenticated) {
    return null;
  }

  if (isLoginPage) {
    return (
      <TooltipProvider>
        <Login />
        <Toaster />
      </TooltipProvider>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <TooltipProvider>
      <SidebarProvider style={style as React.CSSProperties} defaultOpen={!isMobileView}>
        <div className="flex h-screen w-full">
          <AppSidebar />
          <div className="flex flex-col flex-1">
            <header className="flex items-center justify-between p-4 border-b bg-card">
              <div className="flex items-center gap-3">
                <SidebarTrigger data-testid="button-sidebar-toggle" />
                {user && (
                  <>
                    {isMobileView ? (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="flex items-center gap-2">
                            <span className="text-sm font-medium" data-testid="text-username">
                              {user.fullName}
                            </span>
                            <ChevronDown className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-56">
                          <div className="px-2 py-2">
                            <p className="text-xs text-muted-foreground">Role</p>
                            <p className="text-sm font-medium" data-testid="text-role">
                              {user.role.replace('_', ' ').toUpperCase()}
                            </p>
                          </div>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => setIsNotificationCenterOpen(true)}>
                            <Bell className="h-4 w-4 mr-2" />
                            {t("common.notifications")}
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
                            {theme === "dark" ? <Sun className="h-4 w-4 mr-2" /> : <Moon className="h-4 w-4 mr-2" />}
                            {theme === "dark" ? "Light Mode" : "Dark Mode"}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => logout()}>
                            <LogOut className="h-4 w-4 mr-2" />
                            Logout
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground" data-testid="text-username">
                          {user.fullName}
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded-md bg-muted" data-testid="text-role">
                          {user.role.replace('_', ' ').toUpperCase()}
                        </span>
                      </div>
                    )}
                  </>
                )}
              </div>
              {!isMobileView && (
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsNotificationCenterOpen(true)}
                    data-testid="button-open-notifications"
                  >
                    <NotificationBadge />
                    <span className="ml-2">{t("common.notifications")}</span>
                  </Button>
                  <LanguageSelector />
                  <ThemeToggle />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => logout()}
                    data-testid="button-logout"
                  >
                    Logout
                  </Button>
                </div>
              )}
            </header>
            <main className="flex-1 overflow-hidden">
              <ProtectedRouter />
            </main>
          </div>
        </div>
      </SidebarProvider>
      <NotificationCenter 
        isOpen={isNotificationCenterOpen}
        onClose={() => setIsNotificationCenterOpen(false)}
      />
      <Toaster />
    </TooltipProvider>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light" storageKey="pharmdispense-ui-theme">
        <I18nProvider>
          <AppContent />
        </I18nProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
