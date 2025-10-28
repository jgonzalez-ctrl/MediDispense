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
import { I18nProvider, useT } from "@/i18n/I18nContext";
import { LanguageSelector } from "@/components/LanguageSelector";
import { useAuth } from "@/hooks/useAuth";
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
import { NotificationCenter, NotificationBadge } from "@/components/NotificationCenter";
import { Loader2 } from "lucide-react";

function DashboardRoute() {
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
      <Route path="/:medication/:status" component={MedicationView} />
      <Route path="/injections" component={InjectionSchedules} />
      <Route path="/inventory" component={Inventory} />
      <Route path="/reports" component={Reports} />
      <Route path="/role-manual" component={RoleManual} />
      <Route path="/audit-logs" component={AuditLogs} />
      <Route path="/settings" component={Settings} />
      <Route path="/training" component={Training} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AppContent() {
  const [isNotificationCenterOpen, setIsNotificationCenterOpen] = useState(false);
  const [location, setLocation] = useLocation();
  const { isAuthenticated, isLoading, logout, user } = useAuth();
  const t = useT();
  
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
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground" data-testid="text-username">
                      {user.fullName}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-md bg-muted" data-testid="text-role">
                      {user.role.replace('_', ' ').toUpperCase()}
                    </span>
                  </div>
                )}
              </div>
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
