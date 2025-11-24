import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { UserPlus, Key, Edit, Settings as SettingsIcon, Shield, RefreshCw, CheckCircle2, XCircle, Loader2, Circle, LayoutGrid } from "lucide-react";
import type { User, Module } from "@shared/schema";
import { useAuth } from "@/hooks/useAuth";
import { hasCapability } from "@/lib/capabilities";

type SyncStatus = 'pending' | 'running' | 'success' | 'error';

interface SyncProgress {
  name: string;
  status: SyncStatus;
  message?: string;
}

export default function Settings() {
  const { toast } = useToast();
  const { user: currentUser } = useAuth();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [modulesDialogOpen, setModulesDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedModules, setSelectedModules] = useState<string[]>([]);
  const [syncProgressOpen, setSyncProgressOpen] = useState(false);
  const [syncInFlight, setSyncInFlight] = useState(false);
  const [syncProgress, setSyncProgress] = useState<SyncProgress[]>([
    { name: 'External Orders', status: 'pending' },
    { name: 'B20 Diagnosis', status: 'pending' },
    { name: 'Care Manager Patients', status: 'pending' },
    { name: 'Billing Cash Pay', status: 'pending' },
    { name: 'Front Desk Tasks', status: 'pending' },
  ]);
  
  // Check if user has permission to manage users
  const canManageUsers = currentUser && (currentUser.role === 'admin' || currentUser.role === 'manager');

  // Form states
  const [newUser, setNewUser] = useState({
    username: "",
    password: "",
    fullName: "",
    email: "",
    role: "front_desk"
  });

  const [editUser, setEditUser] = useState({
    fullName: "",
    email: "",
    role: "",
    isActive: true
  });

  const [newPassword, setNewPassword] = useState("");

  // Fetch all users (only if user has permission)
  const { data: users = [], isLoading, error } = useQuery<Omit<User, 'password'>[]>({
    queryKey: ['/api/users'],
    enabled: !!canManageUsers,
  });
  
  // Fetch all available modules
  const { data: allModules = [] } = useQuery<Module[]>({
    queryKey: ['/api/modules'],
    enabled: !!canManageUsers,
  });
  
  // Fetch modules for selected user
  const { data: userModules = [], refetch: refetchUserModules } = useQuery<Module[]>({
    queryKey: ['/api/users', selectedUser?.id, 'modules'],
    enabled: !!selectedUser && modulesDialogOpen,
  });
  
  // Fetch modules for all users to display in table
  const { data: allUserModules = {}, refetch: refetchAllUserModules, isLoading: isLoadingModules } = useQuery<Record<string, Module[]>>({
    queryKey: ['/api/users/all-modules'],
    queryFn: async () => {
      console.log('[Settings] Fetching modules for all users...');
      if (!users || users.length === 0) {
        console.log('[Settings] No users, returning empty modules map');
        return {};
      }
      
      const modulePromises = users.map(async (user) => {
        const res = await fetch(`/api/users/${user.id}/modules`);
        const modules = await res.json();
        console.log(`[Settings] User ${user.username} (${user.id}) has ${modules.length} modules:`, modules);
        return { userId: user.id, modules };
      });
      
      const results = await Promise.all(modulePromises);
      const modulesMap: Record<string, Module[]> = {};
      results.forEach(({ userId, modules }) => {
        modulesMap[userId] = modules;
      });
      console.log('[Settings] All user modules loaded:', modulesMap);
      console.log('[Settings] Module map keys:', Object.keys(modulesMap));
      return modulesMap;
    },
    enabled: !!users && users.length > 0,
  });

  // Create user mutation
  const createMutation = useMutation({
    mutationFn: async (userData: typeof newUser) => {
      const res = await apiRequest('POST', '/api/users', userData);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      setCreateDialogOpen(false);
      setNewUser({ username: "", password: "", fullName: "", email: "", role: "front_desk" });
      toast({
        title: "Success",
        description: "User created successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create user",
        variant: "destructive",
      });
    },
  });

  // Update user mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: typeof editUser }) => {
      const res = await apiRequest('PATCH', `/api/users/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      setEditDialogOpen(false);
      setSelectedUser(null);
      toast({
        title: "Success",
        description: "User updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update user",
        variant: "destructive",
      });
    },
  });

  // Update password mutation
  const passwordMutation = useMutation({
    mutationFn: async ({ id, newPassword }: { id: string; newPassword: string }) => {
      const res = await apiRequest('PATCH', `/api/users/${id}/password`, { newPassword });
      return res.json();
    },
    onSuccess: () => {
      setPasswordDialogOpen(false);
      setSelectedUser(null);
      setNewPassword("");
      toast({
        title: "Success",
        description: "Password updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update password",
        variant: "destructive",
      });
    },
  });
  
  // Assign modules mutation
  const assignModulesMutation = useMutation({
    mutationFn: async ({ userId, moduleIds }: { userId: string; moduleIds: string[] }) => {
      const res = await apiRequest('POST', `/api/users/${userId}/modules`, { moduleIds });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      queryClient.invalidateQueries({ queryKey: ['/api/users/all-modules'] });
      refetchUserModules();
      refetchAllUserModules();
      setModulesDialogOpen(false);
      setSelectedUser(null);
      setSelectedModules([]);
      toast({
        title: "Success",
        description: "Modules assigned successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to assign modules",
        variant: "destructive",
      });
    },
  });

  // Cleanup duplicates mutation
  const cleanupMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest('POST', '/api/admin/cleanup-duplicates', {});
      return res.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Cleanup Complete",
        description: `${data.duplicatesRemoved} duplicate orders removed, ${data.ordersKept} unique orders kept`,
      });
      // Invalidate orders to refresh the dashboard
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to cleanup duplicates",
        variant: "destructive",
      });
    },
  });

  // Cleanup orders without names mutation
  const cleanupNoNamesMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest('POST', '/api/admin/cleanup-no-names', {});
      return res.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Cleanup Complete",
        description: `${data.ordersRemoved} orders without patient names removed`,
      });
      // Invalidate orders to refresh the dashboard
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to cleanup orders without names",
        variant: "destructive",
      });
    },
  });

  // Sync B20 diagnosis from Snowflake
  const syncB20DiagnosisMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest('POST', '/api/sync/b20-diagnosis', {});
      return res.json();
    },
    onSuccess: (data) => {
      toast({
        title: "B20 Diagnosis Sync Complete",
        description: `${data.patientsMatched} patients matched, ${data.ordersUpdated} orders updated, ${data.patientsNotFound} patients not found`,
      });
      // Invalidate orders to refresh the dashboard
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to sync B20 diagnosis",
        variant: "destructive",
      });
    },
  });

  // Sync Care Manager patients from Snowflake
  const syncCareManagerMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest('POST', '/api/care-manager/sync', {});
      const data = await res.json();
      
      if (!data.success) {
        throw new Error(data.error || data.message || 'Sync failed');
      }
      
      return data;
    },
    onSuccess: (data) => {
      toast({
        title: "Care Manager Sync Complete",
        description: `${data.patientsUpdated} patients updated, ${data.skippedCount} skipped`,
      });
      // Invalidate Care Manager data to refresh the dashboard
      queryClient.invalidateQueries({ queryKey: ['care-manager-patients'] });
      queryClient.invalidateQueries({ queryKey: ['care-manager-sync-state'] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to sync Care Manager patients",
        variant: "destructive",
      });
    },
  });

  // Test Snowflake connection
  const testSnowflakeConnection = async () => {
    try {
      const res = await apiRequest('GET', '/api/snowflake/test-connection', {});
      const data = await res.json();
      
      if (data.success) {
        toast({
          title: "✅ Connection Successful",
          description: `Snowflake connection is working correctly. Server IP: ${data.serverIp}`,
        });
      } else {
        toast({
          title: "❌ Connection Failed",
          description: data.error || "Unable to connect to Snowflake",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      toast({
        title: "❌ Connection Test Failed",
        description: error.message || "Failed to test Snowflake connection",
        variant: "destructive",
      });
    }
  };
  
  // Handle closing sync progress dialog (prevent closing while syncs are running)
  const handleSyncProgressClose = (open: boolean) => {
    if (!open) {
      // Only allow closing if no syncs are currently running
      const hasRunningSync = syncProgress.some(item => item.status === 'running');
      if (hasRunningSync) {
        return; // Prevent closing
      }
    }
    setSyncProgressOpen(open);
  };

  // Handle sync all data with progress tracking
  const handleSyncAll = async () => {
    // Reset and open progress dialog
    setSyncProgress([
      { name: 'External Orders', status: 'pending' },
      { name: 'B20 Diagnosis', status: 'pending' },
      { name: 'Care Manager Patients', status: 'pending' },
      { name: 'Billing Cash Pay', status: 'pending' },
      { name: 'Front Desk Tasks', status: 'pending' },
    ]);
    setSyncProgressOpen(true);
    setSyncInFlight(true);

    const results: any[] = [];
    let hasErrors = false;

    // 1. Sync External Orders
    try {
      setSyncProgress(prev => prev.map((item, idx) => 
        idx === 0 ? { ...item, status: 'running' } : item
      ));
      
      const res = await apiRequest('POST', '/api/sync/external', {});
      const data = await res.json();
      results.push({ name: 'External Orders', data });
      
      setSyncProgress(prev => prev.map((item, idx) => 
        idx === 0 ? { ...item, status: 'success', message: `${data.newOrdersCreated} new orders` } : item
      ));
    } catch (error: any) {
      hasErrors = true;
      setSyncProgress(prev => prev.map((item, idx) => 
        idx === 0 ? { ...item, status: 'error', message: error.message } : item
      ));
    }

    // 2. Sync B20 Diagnosis
    try {
      setSyncProgress(prev => prev.map((item, idx) => 
        idx === 1 ? { ...item, status: 'running' } : item
      ));
      
      const res = await apiRequest('POST', '/api/sync/b20-diagnosis', {});
      const data = await res.json();
      results.push({ name: 'B20 Diagnosis', data });
      
      setSyncProgress(prev => prev.map((item, idx) => 
        idx === 1 ? { ...item, status: 'success', message: `${data.ordersUpdated} orders updated` } : item
      ));
    } catch (error: any) {
      hasErrors = true;
      setSyncProgress(prev => prev.map((item, idx) => 
        idx === 1 ? { ...item, status: 'error', message: error.message } : item
      ));
    }

    // 3. Sync Care Manager Patients
    try {
      setSyncProgress(prev => prev.map((item, idx) => 
        idx === 2 ? { ...item, status: 'running' } : item
      ));
      
      const res = await apiRequest('POST', '/api/care-manager/sync', {});
      const data = await res.json();
      
      if (!data.success) {
        throw new Error(data.error || 'Sync failed');
      }
      
      results.push({ name: 'Care Manager Patients', data });
      
      setSyncProgress(prev => prev.map((item, idx) => 
        idx === 2 ? { ...item, status: 'success', message: `${data.patientsUpdated} patients updated` } : item
      ));
    } catch (error: any) {
      hasErrors = true;
      setSyncProgress(prev => prev.map((item, idx) => 
        idx === 2 ? { ...item, status: 'error', message: error.message } : item
      ));
    }

    // 4. Sync Billing Cash Pay
    try {
      setSyncProgress(prev => prev.map((item, idx) => 
        idx === 3 ? { ...item, status: 'running' } : item
      ));
      
      const res = await apiRequest('POST', '/api/billing/cash-pay/sync', {});
      const data = await res.json();
      results.push({ name: 'Billing Cash Pay', data });
      
      setSyncProgress(prev => prev.map((item, idx) => 
        idx === 3 ? { ...item, status: 'success', message: `${data.recordsUpdated || 0} records updated` } : item
      ));
    } catch (error: any) {
      hasErrors = true;
      setSyncProgress(prev => prev.map((item, idx) => 
        idx === 3 ? { ...item, status: 'error', message: error.message } : item
      ));
    }

    // 5. Sync Front Desk Tasks
    try {
      setSyncProgress(prev => prev.map((item, idx) => 
        idx === 4 ? { ...item, status: 'running' } : item
      ));
      
      const res = await apiRequest('POST', '/api/front-desk/sync', {});
      const data = await res.json();
      results.push({ name: 'Front Desk Tasks', data });
      
      setSyncProgress(prev => prev.map((item, idx) => 
        idx === 4 ? { ...item, status: 'success', message: `${data.tasksUpserted || 0} tasks synced` } : item
      ));
    } catch (error: any) {
      hasErrors = true;
      setSyncProgress(prev => prev.map((item, idx) => 
        idx === 4 ? { ...item, status: 'error', message: error.message } : item
      ));
    }

    // Invalidate all relevant queries
    queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
    queryClient.invalidateQueries({ queryKey: ['care-manager-patients'] });
    queryClient.invalidateQueries({ queryKey: ['care-manager-sync-state'] });
    queryClient.invalidateQueries({ queryKey: ['/api/billing/cash-pay'] });
    queryClient.invalidateQueries({ queryKey: ['/api/front-desk/tasks'] });

    // Mark sync as complete
    setSyncInFlight(false);

    // Show summary toast
    toast({
      title: hasErrors ? "Sync Completed with Errors" : "All Data Synchronized",
      description: hasErrors 
        ? "Check the sync progress dialog for details"
        : "All Snowflake data has been synchronized successfully",
      variant: hasErrors ? "destructive" : "default",
    });
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUser.username || !newUser.password || newUser.password.length < 6) {
      toast({
        title: "Error",
        description: "Username is required and password must be at least 6 characters",
        variant: "destructive",
      });
      return;
    }
    createMutation.mutate(newUser);
  };

  const handleEditUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    updateMutation.mutate({ id: selectedUser.id, data: editUser });
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    if (newPassword.length < 6) {
      toast({
        title: "Error",
        description: "Password must be at least 6 characters",
        variant: "destructive",
      });
      return;
    }
    passwordMutation.mutate({ id: selectedUser.id, newPassword });
  };

  const openEditDialog = (user: Omit<User, 'password'>) => {
    setSelectedUser(user as User);
    setEditUser({
      fullName: user.fullName || "",
      email: user.email || "",
      role: user.role,
      isActive: user.isActive ?? true
    });
    setEditDialogOpen(true);
  };

  const openPasswordDialog = (user: Omit<User, 'password'>) => {
    setSelectedUser(user as User);
    setNewPassword("");
    setPasswordDialogOpen(true);
  };
  
  const openModulesDialog = (user: Omit<User, 'password'>) => {
    setSelectedUser(user as User);
    setModulesDialogOpen(true);
  };
  
  // Auto-load user's current modules when dialog opens
  useEffect(() => {
    if (modulesDialogOpen && userModules.length >= 0) {
      const currentModuleIds = userModules.map(m => m.id);
      setSelectedModules(currentModuleIds);
    }
  }, [userModules, modulesDialogOpen]);
  
  const handleToggleModule = (moduleId: string) => {
    setSelectedModules(prev => {
      if (prev.includes(moduleId)) {
        return prev.filter(id => id !== moduleId);
      } else {
        return [...prev, moduleId];
      }
    });
  };
  
  const handleSaveModules = () => {
    if (!selectedUser) return;
    assignModulesMutation.mutate({
      userId: selectedUser.id,
      moduleIds: selectedModules,
    });
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'admin': return 'default';
      case 'manager': return 'secondary';
      case 'pharmacy': return 'outline';
      case 'nurse': return 'outline';
      case 'care_manager': return 'outline';
      case 'front_desk': return 'outline';
      default: return 'outline';
    }
  };

  const formatRole = (role: string) => {
    return role.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  // If user doesn't have permission
  if (!canManageUsers) {
    return (
      <div className="container mx-auto p-6 max-w-7xl" data-testid="page-settings">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-6 w-6" />
              Access Restricted
            </CardTitle>
            <CardDescription>
              You don't have permission to access this page
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Only Admin and Manager users can access System Settings. Please contact your administrator if you need access.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-7xl h-full overflow-y-auto" data-testid="page-settings">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2" data-testid="text-page-title">
            <SettingsIcon className="h-8 w-8" />
            System Settings
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage users, roles, and system configuration
          </p>
        </div>
        <Button 
          onClick={() => setCreateDialogOpen(true)}
          data-testid="button-create-user"
        >
          <UserPlus className="h-4 w-4 mr-2" />
          Create User
        </Button>
      </div>

      <Card data-testid="card-user-management">
        <CardHeader>
          <CardTitle>User Management</CardTitle>
          <CardDescription>
            Create, edit, and manage user accounts and permissions
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8" data-testid="loading-users">Loading users...</div>
          ) : users.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground" data-testid="no-users">
              No users found. Create your first user to get started.
            </div>
          ) : (
            <div className="max-h-96 overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Username</TableHead>
                    <TableHead>Full Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Modules</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id} data-testid={`row-user-${user.id}`}>
                      <TableCell className="font-medium" data-testid={`text-username-${user.id}`}>
                        {user.username}
                      </TableCell>
                      <TableCell data-testid={`text-fullname-${user.id}`}>
                        {user.fullName || '-'}
                      </TableCell>
                      <TableCell data-testid={`text-email-${user.id}`}>
                        {user.email || '-'}
                      </TableCell>
                      <TableCell>
                        <Badge variant={getRoleBadgeVariant(user.role)} data-testid={`badge-role-${user.id}`}>
                          {formatRole(user.role)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {allUserModules[user.id] && allUserModules[user.id].length > 0 ? (
                            allUserModules[user.id].map((module) => (
                              <Badge 
                                key={module.id} 
                                variant="outline" 
                                className="text-xs"
                                data-testid={`badge-module-${user.id}-${module.id}`}
                              >
                                {module.name}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-sm text-muted-foreground" data-testid={`text-no-modules-${user.id}`}>
                              No modules
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={user.isActive ? "default" : "outline"}
                          data-testid={`badge-status-${user.id}`}
                        >
                          {user.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openEditDialog(user)}
                          data-testid={`button-edit-${user.id}`}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openPasswordDialog(user)}
                          data-testid={`button-password-${user.id}`}
                        >
                          <Key className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openModulesDialog(user)}
                          data-testid={`button-modules-${user.id}`}
                        >
                          <LayoutGrid className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* System Maintenance Card */}
      <Card className="mt-6" data-testid="card-system-maintenance">
        <CardHeader>
          <CardTitle>System Maintenance</CardTitle>
          <CardDescription>
            Administrative tools for database cleanup and system optimization
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 border-2 border-primary/20 rounded-lg bg-primary/5">
            <div className="flex-1">
              <h3 className="font-medium flex items-center gap-2" data-testid="text-sync-all-title">
                <RefreshCw className="h-4 w-4" />
                Sync All Snowflake Data
              </h3>
              <p className="text-sm text-muted-foreground mt-1">
                Synchronize all data from Snowflake: External Orders, B20 Diagnosis, Care Manager Patients, Billing Records, and Front Desk Tasks. This will update all modules with the latest information.
              </p>
            </div>
            <Button 
              onClick={testSnowflakeConnection}
              variant="outline"
              data-testid="button-test-snowflake"
            >
              <Circle className="h-4 w-4 mr-2" />
              Test Snowflake Connection
            </Button>
            <Button 
              onClick={handleSyncAll}
              disabled={syncInFlight}
              data-testid="button-sync-all"
            >
              {syncInFlight ? "Syncing All..." : "Sync All Data"}
            </Button>
          </div>
          
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div className="flex-1">
              <h3 className="font-medium" data-testid="text-cleanup-title">Remove Duplicate Orders</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Clean up duplicate medication orders from the database. Keeps the most recent order for each patient/medication/date combination.
              </p>
            </div>
            <Button 
              variant="outline"
              onClick={() => cleanupMutation.mutate()}
              disabled={cleanupMutation.isPending}
              data-testid="button-cleanup-duplicates"
            >
              {cleanupMutation.isPending ? "Cleaning..." : "Run Cleanup"}
            </Button>
          </div>
          
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div className="flex-1">
              <h3 className="font-medium" data-testid="text-cleanup-no-names-title">Remove Orders Without Patient Names</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Delete all medication orders that don't have patient names. These orders cannot be properly tracked and are invalid.
              </p>
            </div>
            <Button 
              variant="outline"
              onClick={() => cleanupNoNamesMutation.mutate()}
              disabled={cleanupNoNamesMutation.isPending}
              data-testid="button-cleanup-no-names"
            >
              {cleanupNoNamesMutation.isPending ? "Cleaning..." : "Run Cleanup"}
            </Button>
          </div>
          
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div className="flex-1">
              <h3 className="font-medium" data-testid="text-sync-b20-title">Sync B20 Diagnosis from Snowflake</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Synchronize HIV (B20) diagnosis information from Snowflake database to update patient orders. This identifies patients with chronic B20 diagnosis.
              </p>
            </div>
            <Button 
              variant="outline"
              onClick={() => syncB20DiagnosisMutation.mutate()}
              disabled={syncB20DiagnosisMutation.isPending}
              data-testid="button-sync-b20-diagnosis"
            >
              {syncB20DiagnosisMutation.isPending ? "Syncing..." : "Sync B20 Diagnosis"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Care Manager Sync - Visible to Care Manager, Admin, and Manager users */}
      {(currentUser?.role === 'care_manager' || currentUser?.role === 'admin' || currentUser?.role === 'manager') && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Care Manager Patient Sync
            </CardTitle>
            <CardDescription>Manage BLISSCARE PROGRAM patient synchronization</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex-1">
                <h3 className="font-medium" data-testid="text-sync-care-manager-title">Sync BLISSCARE Patients from Snowflake</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Manually synchronize BLISSCARE PROGRAM patient data from Snowflake database. This updates patient information, visit history, and diagnosis status for Care Manager dashboard.
                </p>
              </div>
              <Button 
                variant="outline"
                onClick={() => syncCareManagerMutation.mutate()}
                disabled={syncCareManagerMutation.isPending}
                data-testid="button-sync-care-manager"
              >
                {syncCareManagerMutation.isPending ? "Syncing..." : "Sync Patients"}
              </Button>
            </div>
            
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex-1">
                <h3 className="font-medium" data-testid="text-sync-front-desk-title">Sync Front Desk Tasks from Snowflake</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Manually synchronize Front Desk appointment tasks from Snowflake database. This recovers missing November data and updates the task queue with the latest appointments.
                </p>
              </div>
              <Button 
                variant="outline"
                onClick={async () => {
                  try {
                    const res = await apiRequest('POST', '/api/front-desk/sync', {});
                    const data = await res.json();
                    queryClient.invalidateQueries({ queryKey: ['/api/front-desk/tasks'] });
                    toast({
                      title: "Front Desk Tasks Synced",
                      description: `${data.tasksUpserted || 0} tasks synchronized from Snowflake`,
                    });
                  } catch (error: any) {
                    toast({
                      title: "Sync Failed",
                      description: error.message || "Failed to sync Front Desk tasks",
                      variant: "destructive",
                    });
                  }
                }}
                data-testid="button-sync-front-desk"
              >
                Sync Front Desk
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Create User Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent data-testid="dialog-create-user">
          <DialogHeader>
            <DialogTitle>Create New User</DialogTitle>
            <DialogDescription>
              Add a new user to the system. Training will be automatically assigned based on role.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateUser}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username *</Label>
                <Input
                  id="username"
                  value={newUser.username}
                  onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                  placeholder="Enter username"
                  data-testid="input-username"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password *</Label>
                <Input
                  id="password"
                  type="password"
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  placeholder="Minimum 6 characters"
                  data-testid="input-password"
                  required
                  minLength={6}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  value={newUser.fullName}
                  onChange={(e) => setNewUser({ ...newUser, fullName: e.target.value })}
                  placeholder="Enter full name"
                  data-testid="input-fullname"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  placeholder="Enter email"
                  data-testid="input-email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Role *</Label>
                <Select
                  value={newUser.role}
                  onValueChange={(value) => setNewUser({ ...newUser, role: value })}
                >
                  <SelectTrigger data-testid="select-role">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="front_desk">Front Desk</SelectItem>
                    <SelectItem value="nurse">Nurse</SelectItem>
                    <SelectItem value="care_manager">Care Manager</SelectItem>
                    <SelectItem value="pharmacy">Pharmacy</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateDialogOpen(false)}
                data-testid="button-cancel-create"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending}
                data-testid="button-submit-create"
              >
                {createMutation.isPending ? "Creating..." : "Create User"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent data-testid="dialog-edit-user">
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>
              Update user information. Changing role will assign new training.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditUser}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-fullName">Full Name</Label>
                <Input
                  id="edit-fullName"
                  value={editUser.fullName}
                  onChange={(e) => setEditUser({ ...editUser, fullName: e.target.value })}
                  placeholder="Enter full name"
                  data-testid="input-edit-fullname"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-email">Email</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={editUser.email}
                  onChange={(e) => setEditUser({ ...editUser, email: e.target.value })}
                  placeholder="Enter email"
                  data-testid="input-edit-email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-role">Role</Label>
                <Select
                  value={editUser.role}
                  onValueChange={(value) => setEditUser({ ...editUser, role: value })}
                >
                  <SelectTrigger data-testid="select-edit-role">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="front_desk">Front Desk</SelectItem>
                    <SelectItem value="nurse">Nurse</SelectItem>
                    <SelectItem value="care_manager">Care Manager</SelectItem>
                    <SelectItem value="pharmacy">Pharmacy</SelectItem>
                    <SelectItem value="manager">Manager</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="edit-isActive"
                  checked={editUser.isActive}
                  onChange={(e) => setEditUser({ ...editUser, isActive: e.target.checked })}
                  className="h-4 w-4"
                  data-testid="checkbox-edit-active"
                />
                <Label htmlFor="edit-isActive">Active</Label>
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditDialogOpen(false)}
                data-testid="button-cancel-edit"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={updateMutation.isPending}
                data-testid="button-submit-edit"
              >
                {updateMutation.isPending ? "Updating..." : "Update User"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Change Password Dialog */}
      <Dialog open={passwordDialogOpen} onOpenChange={setPasswordDialogOpen}>
        <DialogContent data-testid="dialog-change-password">
          <DialogHeader>
            <DialogTitle>Change Password</DialogTitle>
            <DialogDescription>
              Set a new password for {selectedUser?.username}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdatePassword}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="newPassword">New Password *</Label>
                <Input
                  id="newPassword"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  data-testid="input-new-password"
                  required
                  minLength={6}
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setPasswordDialogOpen(false)}
                data-testid="button-cancel-password"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={passwordMutation.isPending}
                data-testid="button-submit-password"
              >
                {passwordMutation.isPending ? "Updating..." : "Update Password"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Manage Modules Dialog */}
      <Dialog open={modulesDialogOpen} onOpenChange={setModulesDialogOpen}>
        <DialogContent data-testid="dialog-manage-modules">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <LayoutGrid className="h-5 w-5" />
              Manage Modules
            </DialogTitle>
            <DialogDescription>
              Select which modules {selectedUser?.username} can access
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            {allModules.length === 0 ? (
              <div className="text-center text-muted-foreground py-4">
                No modules available
              </div>
            ) : (
              <div className="space-y-3">
                {allModules.map((module) => (
                  <div 
                    key={module.id} 
                    className="flex items-center space-x-3 p-3 border rounded-lg hover-elevate"
                    data-testid={`module-item-${module.id}`}
                  >
                    <Checkbox
                      id={`module-${module.id}`}
                      checked={selectedModules.includes(module.id)}
                      onCheckedChange={() => handleToggleModule(module.id)}
                      data-testid={`checkbox-module-${module.id}`}
                    />
                    <Label 
                      htmlFor={`module-${module.id}`}
                      className="flex-1 cursor-pointer"
                    >
                      <div className="font-medium">{module.name}</div>
                      {module.description && (
                        <div className="text-sm text-muted-foreground">
                          {module.description}
                        </div>
                      )}
                    </Label>
                  </div>
                ))}
              </div>
            )}
            
            <div className="pt-4 border-t">
              <p className="text-sm text-muted-foreground">
                Selected: <span className="font-medium">{selectedModules.length}</span> of {allModules.length} modules
              </p>
            </div>
          </div>
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setModulesDialogOpen(false);
                setSelectedUser(null);
                setSelectedModules([]);
              }}
              data-testid="button-cancel-modules"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveModules}
              disabled={assignModulesMutation.isPending}
              data-testid="button-save-modules"
            >
              {assignModulesMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Save Modules
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Sync Progress Dialog */}
      <Dialog open={syncProgressOpen} onOpenChange={handleSyncProgressClose}>
        <DialogContent data-testid="dialog-sync-progress">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <RefreshCw className="h-5 w-5" />
              Synchronizing All Data from Snowflake
            </DialogTitle>
            <DialogDescription>
              Progress of each synchronization operation
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-4">
            {syncProgress.map((item, idx) => (
              <div key={idx} className="flex items-center gap-3 p-3 border rounded-lg" data-testid={`sync-progress-item-${idx}`}>
                <div className="flex-shrink-0">
                  {item.status === 'pending' && <Circle className="h-5 w-5 text-muted-foreground" />}
                  {item.status === 'running' && <Loader2 className="h-5 w-5 animate-spin text-primary" />}
                  {item.status === 'success' && <CheckCircle2 className="h-5 w-5 text-green-600" />}
                  {item.status === 'error' && <XCircle className="h-5 w-5 text-destructive" />}
                </div>
                <div className="flex-1">
                  <div className="font-medium">{item.name}</div>
                  {item.message && (
                    <div className={`text-sm ${item.status === 'error' ? 'text-destructive' : 'text-muted-foreground'}`}>
                      {item.message}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setSyncProgressOpen(false)}
              disabled={syncProgress.some(item => item.status === 'running')}
              data-testid="button-close-sync-progress"
            >
              {syncProgress.some(item => item.status === 'running') ? "Syncing..." : "Close"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
