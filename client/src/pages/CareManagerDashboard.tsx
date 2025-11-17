import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useIsMobile } from "@/hooks/use-mobile";
import { useT } from "@/i18n/I18nContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Users, AlertTriangle, Clock, RefreshCw, MoreVertical, CreditCard, FileText, Search } from "lucide-react";
import { format, parseISO } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { apiRequest } from "@/lib/queryClient";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertCareManagerActionSchema } from "@shared/schema";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import PatientIDCardModal from "@/components/PatientIDCardModal";

interface SnowflakePatient {
  id: string;
  lastName: string | null;
  firstName: string | null;
  dob: string | null;
  gender: string | null;
  address: string | null;
  mobilePhone: string | null;
  email: string | null;
  diagnosisType: string;
  insurancePrimary: string | null;
  insurancePrimaryIssuedate: string | null;
  insurancePrimaryExpirationdate: string | null;
  insuranceSecondary: string | null;
  insuranceSecondaryIssuedate: string | null;
  insuranceSecondaryExpirationdate: string | null;
  lastVisitDate: string | null;
  lastVisitType: string | null;
  lastVisitProvider: string | null;
  nextVisitDate: string | null;
  nextVisitType: string | null;
  nextVisitProvider: string | null;
  monthsBetweenVisits: string | null;
  targetDateBetweenVisits: string | null;
  syncedAt: string;
  lastAdministered?: string | null;
}

const ACTION_TYPES = [
  { value: 'call_made', label: 'Call Made' },
  { value: 'email_sent', label: 'Email Sent' },
  { value: 'message_left', label: 'Message Left' },
  { value: 'appointment_scheduled', label: 'Appointment Scheduled' },
  { value: 'follow_up_needed', label: 'Follow-up Needed' },
  { value: 'other', label: 'Other' },
];

function getPatientAlertFlag(patient: SnowflakePatient): 'red' | 'yellow' | null {
  // Patients without a next visit date ALWAYS need assistance (red flag)
  if (!patient.nextVisitDate) return 'red';
  
  const months = parseFloat(patient.monthsBetweenVisits || '0');
  const isB20 = patient.diagnosisType === 'B20';
  
  // Red flags based on monthsBetweenVisits
  if (isB20 && months > 3) return 'red';
  if (!isB20 && months > 6) return 'red';
  
  // Yellow flags (warning before red)
  if (isB20 && months > 2.5) return 'yellow';
  if (!isB20 && months > 5) return 'yellow';
  
  return null;
}

function getInsuranceExpirationStatus(expirationDate: string | null): 'expired' | 'expiring_soon' | null {
  if (!expirationDate) return null;
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const expDate = new Date(expirationDate);
  expDate.setHours(0, 0, 0, 0);
  
  // Already expired
  if (expDate < today) return 'expired';
  
  // Expires in next 30 days
  const daysUntilExpiration = Math.ceil((expDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (daysUntilExpiration <= 30) return 'expiring_soon';
  
  return null;
}

// Helper to format dates without timezone issues
// Uses parseISO to correctly handle date-only strings from database
function formatDateLocal(dateString: string | null | undefined): string {
  if (!dateString) return 'N/A';
  
  try {
    // parseISO correctly handles date strings without timezone info
    // It treats them as local dates, avoiding timezone conversion issues
    const date = parseISO(dateString);
    return format(date, 'MM/dd/yyyy');
  } catch {
    return 'N/A';
  }
}

const actionFormSchema = insertCareManagerActionSchema.extend({
  actionType: z.string().min(1, "Action type is required"),
  comment: z.string().min(1, "Comment is required").min(10, "Comment must be at least 10 characters"),
});

export default function CareManagerDashboard() {
  const [selectedPatient, setSelectedPatient] = useState<SnowflakePatient | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isActionDialogOpen, setIsActionDialogOpen] = useState(false);
  const [actionPatient, setActionPatient] = useState<SnowflakePatient | null>(null);
  const [isIdCardModalOpen, setIsIdCardModalOpen] = useState(false);
  const [idCardPatient, setIdCardPatient] = useState<SnowflakePatient | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { user } = useAuth();
  const isMobile = useIsMobile();
  const t = useT();

  const form = useForm<z.infer<typeof actionFormSchema>>({
    resolver: zodResolver(actionFormSchema),
    defaultValues: {
      patientId: '',
      actionType: '',
      comment: '',
    },
  });

  const { data: patients = [], isLoading } = useQuery<Array<SnowflakePatient & { 
    orders: any[], 
    lastAdministered?: string | null, 
    lastActionDate?: string | null, 
    lastActionBy?: string | null, 
    lastActionType?: string | null 
  }>>({
    queryKey: ['care-manager-patients-with-orders'],
    queryFn: async () => {
      const response = await fetch('/api/care-manager/patients-with-orders');
      if (!response.ok) throw new Error('Failed to fetch patients');
      return response.json();
    },
    refetchInterval: 300000,
  });

  const { data: syncState } = useQuery({
    queryKey: ['care-manager-sync-state'],
    queryFn: async () => {
      const response = await fetch('/api/care-manager/sync-state');
      if (!response.ok) throw new Error('Failed to fetch sync state');
      return response.json();
    },
    refetchInterval: 60000,
  });

  // Get patient actions when viewing details
  const { data: patientActions = [] } = useQuery<any[]>({
    queryKey: ['care-manager-actions', selectedPatient?.id],
    queryFn: async () => {
      if (!selectedPatient?.id) return [];
      const response = await fetch(`/api/care-manager/actions?patientId=${selectedPatient.id}`);
      if (!response.ok) throw new Error('Failed to fetch actions');
      return response.json();
    },
    enabled: !!selectedPatient?.id && isDetailsModalOpen
  });

  // Get urgent alerts (appointment_scheduled or follow_up_needed)
  const { data: urgentAlerts = [] } = useQuery<Array<{
    id: string;
    patientId: string;
    actionType: string;
    comment: string;
    createdAt: string;
    createdBy: string;
    patientFirstName: string;
    patientLastName: string;
    createdByUsername: string;
  }>>({
    queryKey: ['care-manager-urgent-alerts'],
    queryFn: async () => {
      const response = await fetch('/api/care-manager/urgent-alerts');
      if (!response.ok) throw new Error('Failed to fetch urgent alerts');
      return response.json();
    },
    refetchInterval: 60000, // Refresh every minute
  });

  const actionMutation = useMutation({
    mutationFn: async (data: { patientId: string; actionType: string; comment: string }) => {
      return apiRequest('POST', '/api/care-manager/actions', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['care-manager-patients'] });
      queryClient.invalidateQueries({ queryKey: ['care-manager-patients-with-orders'] });
      queryClient.invalidateQueries({ queryKey: ['care-manager-actions'] });
      queryClient.invalidateQueries({ queryKey: ['care-manager-urgent-alerts'] });
      toast({
        title: "Action Recorded",
        description: "Care Manager action has been saved successfully.",
      });
      setIsActionDialogOpen(false);
      form.reset();
      setActionPatient(null);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to record action",
        variant: "destructive",
      });
    },
  });

  const handleOpenActionDialog = (patient: SnowflakePatient) => {
    setActionPatient(patient);
    form.reset({
      patientId: patient.id,
      actionType: '',
      comment: '',
    });
    setIsActionDialogOpen(true);
  };

  const handleSubmitAction = (values: z.infer<typeof actionFormSchema>) => {
    actionMutation.mutate(values);
  };

  const handleOpenDetails = (patient: SnowflakePatient) => {
    setSelectedPatient(patient);
    setIsDetailsModalOpen(true);
  };

  const handlePrintIdCard = (patient: SnowflakePatient) => {
    setIdCardPatient(patient);
    setIsIdCardModalOpen(true);
  };

  // Filter patients based on search term
  const filteredPatients = patients.filter(patient => {
    if (!searchTerm) return true;
    
    const search = searchTerm.toLowerCase();
    const fullName = `${patient.lastName || ''} ${patient.firstName || ''}`.toLowerCase();
    const patientId = (patient.id || '').toLowerCase();
    const diagnosis = (patient.diagnosisType || '').toLowerCase();
    const insurance = (patient.insurancePrimary || '').toLowerCase();
    
    // Search in medications
    const medications = patient.orders?.map(order => (order.vaccineName || '').toLowerCase()).join(' ') || '';
    const ndcs = patient.orders?.map(order => (order.ndc || '').toLowerCase()).join(' ') || '';
    
    return fullName.includes(search) || 
           patientId.includes(search) || 
           diagnosis.includes(search) || 
           insurance.includes(search) ||
           medications.includes(search) ||
           ndcs.includes(search);
  });

  // Sort: Red flags first, then yellow, then by name
  const sortedPatients = [...filteredPatients].sort((a, b) => {
    const flagA = getPatientAlertFlag(a);
    const flagB = getPatientAlertFlag(b);
    
    if (flagA === 'red' && flagB !== 'red') return -1;
    if (flagB === 'red' && flagA !== 'red') return 1;
    if (flagA === 'yellow' && flagB === 'yellow') return 0;
    if (flagA === 'yellow' && !flagB) return -1;
    if (!flagA && flagB === 'yellow') return 1;
    
    const nameA = `${a.lastName || ''} ${a.firstName || ''}`.toLowerCase();
    const nameB = `${b.lastName || ''} ${b.firstName || ''}`.toLowerCase();
    return nameA.localeCompare(nameB);
  });

  const redFlagCount = patients.filter(p => getPatientAlertFlag(p) === 'red').length;
  const yellowFlagCount = patients.filter(p => getPatientAlertFlag(p) === 'yellow').length;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">{t('careManager.loadingPatients')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen overflow-y-auto p-6 space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('careManager.totalPatients')}</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{patients.length}</div>
            <p className="text-xs text-muted-foreground">{t('careManager.blissCaresProgram')}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('careManager.needsAssistance')}</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{redFlagCount}</div>
            <p className="text-xs text-muted-foreground">{t('careManager.immediateFollowUp')}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t('careManager.watchList')}</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{yellowFlagCount}</div>
            <p className="text-xs text-muted-foreground">{t('careManager.approachingTarget')}</p>
          </CardContent>
        </Card>
      </div>

      {/* Urgent Alerts Section */}
      {urgentAlerts.length > 0 && (
        <Card className="border-destructive bg-destructive/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              {t('careManager.urgentAlerts')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {urgentAlerts.map((alert) => (
                <div key={alert.id} className="p-4 bg-background rounded-md border border-destructive/20 hover-elevate active-elevate-2">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="destructive" className="font-semibold">
                          {alert.actionType === 'appointment_scheduled' ? 'APPOINTMENT SCHEDULED' : 'FOLLOW-UP NEEDED'}
                        </Badge>
                        <span className="font-semibold">
                          {alert.patientLastName}, {alert.patientFirstName}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-destructive">
                        {t('careManager.requiresAppointment')}
                      </p>
                      <p className="text-sm text-muted-foreground italic">
                        "{alert.comment}"
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {t('careManager.alertCreatedBy')} <span className="font-medium">{alert.createdByUsername}</span> {t('careManager.alertCreatedAt')} {format(new Date(alert.createdAt), 'MMM dd, yyyy hh:mm a')}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => {
                        const patient = patients.find(p => p.id === alert.patientId);
                        if (patient) handleOpenDetails(patient);
                      }}
                      data-testid={`button-view-alert-${alert.id}`}
                    >
                      {t('careManager.viewPatient')}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Patients Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <CardTitle>{t('careManager.title')}</CardTitle>
              {syncState && (
                <p className="text-xs text-muted-foreground">
                  {t('careManager.lastSync')}: {syncState.lastSyncAt ? format(new Date(syncState.lastSyncAt), 'PPp') : 'Never'}
                </p>
              )}
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder={t('careManager.searchPlaceholder')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-search-patients"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isMobile ? (
            // Mobile Card View
            <div className="space-y-3">
              {sortedPatients.map((patient) => {
                const flag = getPatientAlertFlag(patient);
                return (
                  <Card key={patient.id} className={flag === 'red' ? 'border-destructive' : flag === 'yellow' ? 'border-yellow-500' : ''}>
                    <CardContent className="p-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="font-medium">
                            {patient.lastName}, {patient.firstName}
                          </div>
                          {flag && (
                            <Badge variant={flag === 'red' ? 'destructive' : 'secondary'} className={flag === 'yellow' ? 'bg-yellow-500 text-white' : ''}>
                              {flag === 'red' ? t('careManager.actionBadge') : t('careManager.watchBadge')}
                            </Badge>
                          )}
                        </div>
                        <div className="text-sm text-muted-foreground">ID: {patient.id}</div>
                        <div className="text-sm">
                          <strong>{t('careManager.diagnosis')}:</strong> {patient.diagnosisType || 'N/A'}
                        </div>
                        <div className="text-sm">
                          <strong>{t('careManager.insurance')}:</strong> {patient.insurancePrimary || 'N/A'}
                        </div>
                        <div className="text-sm">
                          <strong>{t('careManager.medications')}:</strong>{' '}
                          {patient.orders && patient.orders.length > 0 ? (
                            <div className="flex flex-wrap gap-1 mt-1">
                              {patient.orders.map((order: any, idx: number) => (
                                <Badge key={idx} variant="outline" className="text-xs">
                                  {order.vaccineName}
                                </Badge>
                              ))}
                            </div>
                          ) : (
                            <span className="text-muted-foreground">{t('careManager.noMedications')}</span>
                          )}
                        </div>
                        <div className="flex gap-2 mt-3">
                          <Button size="sm" onClick={() => handleOpenActionDialog(patient)} data-testid={`button-ccm-action-${patient.id}`}>
                            {t('careManager.ccmAction')}
                          </Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button size="sm" variant="outline" data-testid={`button-menu-${patient.id}`}>
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handlePrintIdCard(patient)} data-testid={`menu-print-id-${patient.id}`}>
                                <CreditCard className="h-4 w-4 mr-2" />
                                {t('careManager.printId')}
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleOpenDetails(patient)} data-testid={`menu-details-${patient.id}`}>
                                <FileText className="h-4 w-4 mr-2" />
                                {t('careManager.details')}
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            // Desktop Table View
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2 font-medium">{t('careManager.table.action')}</th>
                    <th className="text-left p-2 font-medium">{t('careManager.table.id')}</th>
                    <th className="text-left p-2 font-medium">{t('careManager.table.medication')}</th>
                    <th className="text-left p-2 font-medium">{t('careManager.table.ndc')}</th>
                    <th className="text-left p-2 font-medium">{t('careManager.table.lastAdministered')}</th>
                    <th className="text-left p-2 font-medium">{t('careManager.table.diagnosis')}</th>
                    <th className="text-left p-2 font-medium">{t('careManager.table.insurance')}</th>
                    <th className="text-left p-2 font-medium">{t('careManager.table.lastVisit')}</th>
                    <th className="text-left p-2 font-medium">{t('careManager.table.nextVisit')}</th>
                    <th className="text-left p-2 font-medium">{t('careManager.table.workedBy')}</th>
                    <th className="text-left p-2 font-medium">{t('careManager.table.lastAction')}</th>
                    <th className="text-left p-2 font-medium">{t('careManager.table.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedPatients.map((patient) => {
                    const flag = getPatientAlertFlag(patient);
                    return (
                      <tr key={patient.id} className="border-b hover-elevate" data-testid={`row-patient-${patient.id}`}>
                        <td className="p-2">
                          {flag === 'red' && (
                            <AlertTriangle className="h-5 w-5 text-destructive" />
                          )}
                          {flag === 'yellow' && (
                            <Clock className="h-5 w-5 text-yellow-500" />
                          )}
                        </td>
                        <td className="p-2 text-sm" data-testid={`text-patient-id-${patient.id}`}>{patient.id}</td>
                        <td className="p-2 text-sm text-muted-foreground" data-testid={`text-medication-${patient.id}`}>
                          {patient.orders && patient.orders.length > 0 ? (
                            <div className="space-y-1">
                              {patient.orders.map((order: any, idx: number) => {
                                const medName = order.vaccineName || '';
                                const firstWord = medName.split(' ')[0];
                                return (
                                  <div key={idx} className="text-xs" title={medName}>
                                    <Badge variant="outline" className="text-xs">
                                      {firstWord}
                                    </Badge>
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <span className="text-xs text-muted-foreground">{t('careManager.noMedications')}</span>
                          )}
                        </td>
                        <td className="p-2 text-center" data-testid={`text-ndc-${patient.id}`}>
                          {patient.orders && patient.orders.length > 0 ? (
                            <div className="space-y-1 flex flex-col items-center">
                              {patient.orders.map((order: any, idx: number) => (
                                <div key={idx}>
                                  {order.ndc && order.ndc !== '' ? (
                                    <Badge variant="outline" className="bg-green-50 dark:bg-green-950 border-green-500">
                                      <span className="text-green-600 dark:text-green-400">✓</span>
                                    </Badge>
                                  ) : (
                                    <span className="text-muted-foreground">-</span>
                                  )}
                                </div>
                              ))}
                            </div>
                          ) : (
                            <span className="text-xs text-muted-foreground">-</span>
                          )}
                        </td>
                        <td className="p-2 text-sm" data-testid={`text-last-administered-${patient.id}`}>
                          {patient.lastAdministered ? (
                            <div className="font-medium">{formatDateLocal(patient.lastAdministered)}</div>
                          ) : (
                            <span className="text-muted-foreground">N/A</span>
                          )}
                        </td>
                        <td className="p-2" data-testid={`text-diagnosis-${patient.id}`}>
                          <Badge variant="outline">{patient.diagnosisType || 'N/A'}</Badge>
                        </td>
                        <td className="p-2 text-sm" data-testid={`text-insurance-${patient.id}`}>
                          <div>
                            <div className="font-medium">{patient.insurancePrimary || 'N/A'}</div>
                            {patient.insurancePrimaryExpirationdate && (
                              <div className={`text-xs ${
                                getInsuranceExpirationStatus(patient.insurancePrimaryExpirationdate) === 'expired' 
                                  ? 'text-destructive font-semibold' 
                                  : getInsuranceExpirationStatus(patient.insurancePrimaryExpirationdate) === 'expiring_soon'
                                  ? 'text-yellow-600 dark:text-yellow-500 font-semibold'
                                  : 'text-muted-foreground'
                              }`}>
                                Exp: {formatDateLocal(patient.insurancePrimaryExpirationdate)}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="p-2 text-sm" data-testid={`text-last-visit-${patient.id}`}>
                          {patient.lastVisitDate ? (
                            <div>
                              <div className="font-medium">{formatDateLocal(patient.lastVisitDate)}</div>
                              <div className="text-xs text-muted-foreground">{patient.lastVisitType || 'N/A'}</div>
                            </div>
                          ) : (
                            <span className="text-muted-foreground">N/A</span>
                          )}
                        </td>
                        <td className="p-2 text-sm" data-testid={`text-next-visit-${patient.id}`}>
                          {patient.nextVisitDate ? (
                            <div>
                              <div className="font-medium">{formatDateLocal(patient.nextVisitDate)}</div>
                              <div className="text-xs text-muted-foreground">{patient.nextVisitType || 'N/A'}</div>
                            </div>
                          ) : (
                            <span className="text-muted-foreground">N/A</span>
                          )}
                        </td>
                        <td className="p-2 text-sm" data-testid={`text-worked-by-${patient.id}`}>
                          {patient.lastActionDate ? (
                            <div className="font-medium">{patient.lastActionBy || t('careManager.unknownUser')}</div>
                          ) : (
                            <span className="text-muted-foreground">{t('careManager.notWorked')}</span>
                          )}
                        </td>
                        <td className="p-2 text-sm" data-testid={`text-last-action-${patient.id}`}>
                          {patient.lastActionDate ? (
                            <div>
                              <div className="text-xs text-muted-foreground">{format(new Date(patient.lastActionDate), 'MM/dd/yyyy hh:mm a')}</div>
                              <Badge variant="outline" className="mt-1">{(patient.lastActionType || '').replace(/_/g, ' ')}</Badge>
                            </div>
                          ) : (
                            <span className="text-muted-foreground">N/A</span>
                          )}
                        </td>
                        <td className="p-2">
                          <div className="flex items-center gap-2">
                            <Button size="sm" onClick={() => handleOpenActionDialog(patient)} data-testid={`button-ccm-action-${patient.id}`}>
                              {t('careManager.ccmAction')}
                            </Button>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button size="sm" variant="ghost" data-testid={`button-menu-${patient.id}`}>
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handlePrintIdCard(patient)} data-testid={`menu-print-id-${patient.id}`}>
                                  <CreditCard className="h-4 w-4 mr-2" />
                                  {t('careManager.printId')}
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleOpenDetails(patient)} data-testid={`menu-details-${patient.id}`}>
                                  <FileText className="h-4 w-4 mr-2" />
                                  {t('careManager.details')}
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {sortedPatients.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  {t('careManager.noPatients')}
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* CCM Action Dialog */}
      <Dialog open={isActionDialogOpen} onOpenChange={setIsActionDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('careManager.recordAction.title')}</DialogTitle>
            <DialogDescription>
              {t('careManager.recordAction.description')} {actionPatient?.lastName}, {actionPatient?.firstName}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmitAction)} className="space-y-4">
              <FormField
                control={form.control}
                name="actionType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Action Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-action-type">
                          <SelectValue placeholder="Select action type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {ACTION_TYPES.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="comment"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('careManager.recordAction.comment')}</FormLabel>
                    <FormControl>
                      <Textarea {...field} placeholder={t('careManager.recordAction.commentPlaceholder')} data-testid="textarea-comment" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsActionDialogOpen(false)} data-testid="button-cancel-action">
                  {t('careManager.recordAction.cancel')}
                </Button>
                <Button type="submit" disabled={actionMutation.isPending} data-testid="button-submit-action">
                  {actionMutation.isPending ? t('careManager.recordAction.saving') : t('careManager.recordAction.save')}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Patient Details Modal */}
      <Dialog open={isDetailsModalOpen} onOpenChange={setIsDetailsModalOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t('careManager.patientDetails.title')}</DialogTitle>
            <DialogDescription>
              {t('careManager.patientDetails.description')} {selectedPatient?.lastName}, {selectedPatient?.firstName}
            </DialogDescription>
          </DialogHeader>
          {selectedPatient && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-muted-foreground">{t('careManager.patientDetails.patientId')}</Label>
                  <p className="font-medium">{selectedPatient.id}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">{t('careManager.patientDetails.name')}</Label>
                  <p className="font-medium">{selectedPatient.lastName}, {selectedPatient.firstName}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">{t('careManager.patientDetails.dob')}</Label>
                  <p className="font-medium">{formatDateLocal(selectedPatient.dob)}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">{t('careManager.patientDetails.gender')}</Label>
                  <p className="font-medium">{selectedPatient.gender || 'N/A'}</p>
                </div>
                <div className="col-span-2">
                  <Label className="text-muted-foreground">{t('careManager.patientDetails.address')}</Label>
                  <p className="font-medium">{selectedPatient.address || 'N/A'}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">{t('careManager.patientDetails.mobilePhone')}</Label>
                  <p className="font-medium">{selectedPatient.mobilePhone || 'N/A'}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">{t('careManager.patientDetails.email')}</Label>
                  <p className="font-medium">{selectedPatient.email || 'N/A'}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">{t('careManager.patientDetails.diagnosisType')}</Label>
                  <p className="font-medium"><Badge>{selectedPatient.diagnosisType || 'N/A'}</Badge></p>
                </div>
                <div>
                  <Label className="text-muted-foreground">{t('careManager.patientDetails.primaryInsurance')}</Label>
                  <p className="font-medium">{selectedPatient.insurancePrimary || 'N/A'}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">{t('careManager.patientDetails.secondaryInsurance')}</Label>
                  <p className="font-medium">{selectedPatient.insuranceSecondary || 'N/A'}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">{t('careManager.patientDetails.lastVisitDate')}</Label>
                  <p className="font-medium">{formatDateLocal(selectedPatient.lastVisitDate)}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">{t('careManager.patientDetails.lastVisitType')}</Label>
                  <p className="font-medium">{selectedPatient.lastVisitType || 'N/A'}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">{t('careManager.patientDetails.lastVisitProvider')}</Label>
                  <p className="font-medium">{selectedPatient.lastVisitProvider || 'N/A'}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">{t('careManager.patientDetails.nextVisitDate')}</Label>
                  <p className="font-medium">{formatDateLocal(selectedPatient.nextVisitDate)}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">{t('careManager.patientDetails.nextVisitType')}</Label>
                  <p className="font-medium">{selectedPatient.nextVisitType || 'N/A'}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">{t('careManager.patientDetails.nextVisitProvider')}</Label>
                  <p className="font-medium">{selectedPatient.nextVisitProvider || 'N/A'}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">{t('careManager.patientDetails.monthsBetween')}</Label>
                  <p className="font-medium">
                    {selectedPatient.monthsBetweenVisits ? parseFloat(selectedPatient.monthsBetweenVisits).toFixed(1) : 'N/A'}
                    {selectedPatient.monthsBetweenVisits && getPatientAlertFlag(selectedPatient) === 'red' && (
                      <Badge variant="destructive" className="ml-2">{t('careManager.patientDetails.exceedsTarget')}</Badge>
                    )}
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">{t('careManager.patientDetails.targetDate')}</Label>
                  <p className="font-medium">{formatDateLocal(selectedPatient.targetDateBetweenVisits)}</p>
                </div>
              </div>

              {/* Medication Status Section */}
              <div className="mt-6 border-t pt-4">
                <h3 className="font-semibold mb-3">{t('careManager.patientDetails.medicationStatus')}</h3>
                {(selectedPatient as any).orders && (selectedPatient as any).orders.length > 0 ? (
                  <div className="space-y-4">
                    {(selectedPatient as any).orders.map((order: any, idx: number) => (
                      <div key={idx} className="p-4 bg-muted rounded-md">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <h4 className="font-semibold text-sm">{order.vaccineName}</h4>
                            <p className="text-xs text-muted-foreground">NDC: {order.ndc || 'N/A'}</p>
                          </div>
                          <Badge variant={order.status === 'dispensed' ? 'default' : 'secondary'}>
                            {order.status || 'in_process'}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          {/* Appointment Information */}
                          <div>
                            <Label className="text-xs text-muted-foreground">{t('careManager.patientDetails.appointmentDate')}</Label>
                            {order.appointmentDate ? (
                              <div>
                                <p className="font-medium">{format(new Date(order.appointmentDate), 'MMM dd, yyyy hh:mm a')}</p>
                                {order.appointmentAssignedBy && (
                                  <p className="text-xs text-muted-foreground">
                                    {t('careManager.patientDetails.assignedBy')}: {order.appointmentAssignedBy}
                                  </p>
                                )}
                                {order.appointmentConfirmedBy && (
                                  <p className="text-xs text-muted-foreground">
                                    {t('careManager.patientDetails.confirmedBy')}: {order.appointmentConfirmedBy}
                                  </p>
                                )}
                              </div>
                            ) : (
                              <p className="text-muted-foreground italic text-xs">{t('careManager.patientDetails.notScheduled')}</p>
                            )}
                          </div>

                          {/* Dispense Information */}
                          <div>
                            <Label className="text-xs text-muted-foreground">{t('careManager.patientDetails.dispensedDate')}</Label>
                            {order.dispenseDate ? (
                              <div>
                                <p className="font-medium">{format(new Date(order.dispenseDate), 'MMM dd, yyyy hh:mm a')}</p>
                                {order.dispensedBy && (
                                  <p className="text-xs text-muted-foreground">
                                    {t('careManager.patientDetails.dispensedBy')}: {order.dispensedBy}
                                  </p>
                                )}
                                {order.preparedBy && (
                                  <p className="text-xs text-muted-foreground">
                                    {t('careManager.patientDetails.preparedBy')}: {order.preparedBy}
                                  </p>
                                )}
                              </div>
                            ) : (
                              <p className="text-muted-foreground italic text-xs">{t('careManager.patientDetails.notDispensed')}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">{t('careManager.patientDetails.noMedications')}</p>
                )}
              </div>

              {/* Care Manager Actions History */}
              <div className="mt-6 border-t pt-4">
                <h3 className="font-semibold mb-3">{t('careManager.patientDetails.actionHistory')}</h3>
                {patientActions.length > 0 ? (
                  <div className="space-y-3 max-h-60 overflow-y-auto">
                    {patientActions.map((action: any) => (
                      <div key={action.id} className="p-3 bg-muted rounded-md">
                        <div className="flex justify-between items-start mb-1">
                          <Badge variant="outline">{action.actionType.replace(/_/g, ' ').toUpperCase()}</Badge>
                          <span className="text-xs text-muted-foreground">
                            {format(new Date(action.createdAt), 'MMM dd, yyyy hh:mm a')}
                          </span>
                        </div>
                        <p className="text-sm mt-2">{action.comment}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">{t('careManager.patientDetails.noActions')}</p>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => setIsDetailsModalOpen(false)} data-testid="button-close-details">{t('careManager.patientDetails.close')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ID Card Modal */}
      {idCardPatient && (
        <PatientIDCardModal
          isOpen={isIdCardModalOpen}
          onClose={() => {
            setIsIdCardModalOpen(false);
            setIdCardPatient(null);
          }}
          patientData={{
            patientId: idCardPatient.id,
            firstName: idCardPatient.firstName || '',
            lastName: idCardPatient.lastName || '',
            dob: idCardPatient.dob ? new Date(idCardPatient.dob) : null,
            photo: null
          }}
        />
      )}
    </div>
  );
}
