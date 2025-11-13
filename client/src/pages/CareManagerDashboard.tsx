import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useIsMobile } from "@/hooks/use-mobile";
import { Users, AlertTriangle, Clock, RefreshCw } from "lucide-react";
import { format, differenceInMonths, parseISO } from "date-fns";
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

interface SnowflakePatient {
  id: string;
  firstName: string | null;
  lastName: string | null;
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
  monthsBetweenVisits: number | null;
  targetDateBetweenVisits: string | null;
  syncedAt: string;
}

interface CareManagerAction {
  id: string;
  patientId: string;
  actionType: string;
  comment: string;
  createdBy: string;
  createdAt: string;
}

const ACTION_TYPES = [
  { value: 'call_made', label: 'Call Made' },
  { value: 'email_sent', label: 'Email Sent' },
  { value: 'message_sent', label: 'Message Sent' },
  { value: 'appointment_scheduled', label: 'Appointment Scheduled' },
  { value: 'follow_up_needed', label: 'Follow-up Needed' },
  { value: 'no_answer', label: 'No Answer' },
  { value: 'left_voicemail', label: 'Left Voicemail' },
];

function safeParseDate(dateString: string | null | undefined): Date | null {
  if (!dateString || dateString.trim() === '') return null;
  try {
    const parsed = parseISO(dateString);
    return isNaN(parsed.getTime()) ? null : parsed;
  } catch {
    return null;
  }
}

function getPatientRedFlag(patient: SnowflakePatient): 'red' | 'yellow' | 'green' {
  if (!patient.lastVisitDate) return 'red'; // Missing data = RED flag for follow-up
  
  const lastVisit = safeParseDate(patient.lastVisitDate);
  if (!lastVisit) return 'red'; // Invalid date = RED flag
  
  const monthsSinceLastVisit = differenceInMonths(new Date(), lastVisit);
  const isB20 = patient.diagnosisType === 'B20';
  
  if (isB20 && monthsSinceLastVisit > 3) return 'red';
  if (!isB20 && monthsSinceLastVisit > 6) return 'red';
  if (isB20 && monthsSinceLastVisit > 2) return 'yellow';
  if (!isB20 && monthsSinceLastVisit > 4) return 'yellow';
  
  return 'green';
}

const actionFormSchema = insertCareManagerActionSchema.omit({ id: true, createdAt: true, createdBy: true }).extend({
  actionType: z.string().min(1, "Action type is required"),
  comment: z.string().min(1, "Comment is required").min(10, "Comment must be at least 10 characters"),
});

export default function CareManagerDashboard() {
  const [selectedPatient, setSelectedPatient] = useState<SnowflakePatient | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isActionDialogOpen, setIsActionDialogOpen] = useState(false);
  const [actionPatient, setActionPatient] = useState<SnowflakePatient | null>(null);

  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { user } = useAuth();
  const isMobile = useIsMobile();

  const form = useForm<z.infer<typeof actionFormSchema>>({
    resolver: zodResolver(actionFormSchema),
    defaultValues: {
      patientId: '',
      actionType: '',
      comment: '',
    },
  });

  const { data: patients = [], isLoading } = useQuery<SnowflakePatient[]>({
    queryKey: ['care-manager-patients'],
    queryFn: async () => {
      const response = await fetch('/api/care-manager/patients');
      if (!response.ok) throw new Error('Failed to fetch patients');
      return response.json();
    },
    refetchInterval: 300000, // Refresh every 5 minutes
  });

  const { data: syncState } = useQuery({
    queryKey: ['care-manager-sync-state'],
    queryFn: async () => {
      const response = await fetch('/api/care-manager/sync-state');
      if (!response.ok) throw new Error('Failed to fetch sync state');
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

  const sortedPatients = [...patients].sort((a, b) => {
    const flagA = getPatientRedFlag(a);
    const flagB = getPatientRedFlag(b);
    
    if (flagA === 'red' && flagB !== 'red') return -1;
    if (flagB === 'red' && flagA !== 'red') return 1;
    if (flagA === 'yellow' && flagB === 'green') return -1;
    if (flagB === 'yellow' && flagA === 'green') return 1;
    
    if (!a.nextVisitDate && b.nextVisitDate) return 1;
    if (a.nextVisitDate && !b.nextVisitDate) return -1;
    if (a.nextVisitDate && b.nextVisitDate) {
      return new Date(a.nextVisitDate).getTime() - new Date(b.nextVisitDate).getTime();
    }
    
    return `${a.lastName} ${a.firstName}`.localeCompare(`${b.lastName} ${b.firstName}`);
  });

  const redFlagCount = patients.filter(p => getPatientRedFlag(p) === 'red').length;
  const yellowFlagCount = patients.filter(p => getPatientRedFlag(p) === 'yellow').length;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <RefreshCw className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-page-title">Care Manager Dashboard</h1>
          <p className="text-muted-foreground">BLISSCARE PROGRAM Patients</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Patients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-patients">{patients.length}</div>
            <p className="text-xs text-muted-foreground">Active BLISSCARE patients</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">High Priority</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive" data-testid="text-red-flags">{redFlagCount}</div>
            <p className="text-xs text-muted-foreground">Patients needing immediate attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Follow-up Needed</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600" data-testid="text-yellow-flags">{yellowFlagCount}</div>
            <p className="text-xs text-muted-foreground">Patients approaching threshold</p>
          </CardContent>
        </Card>
      </div>

      {syncState && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <RefreshCw className="h-4 w-4" />
                <span>Last Sync: {syncState.lastSyncAt && safeParseDate(syncState.lastSyncAt) ? format(safeParseDate(syncState.lastSyncAt)!, 'PPp') : 'Never'}</span>
              </div>
              <Badge variant={syncState.lastSyncStatus === 'success' ? 'default' : 'destructive'}>
                {syncState.lastSyncStatus}
              </Badge>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Patient List</CardTitle>
        </CardHeader>
        <CardContent>
          {sortedPatients.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No BLISSCARE patients found</p>
            </div>
          ) : (
            <div className="space-y-2">
              {sortedPatients.map((patient) => {
                const flag = getPatientRedFlag(patient);
                const fullName = `${patient.lastName}, ${patient.firstName}`;
                const lastVisitParsed = safeParseDate(patient.lastVisitDate);
                const monthsSinceLast = lastVisitParsed 
                  ? differenceInMonths(new Date(), lastVisitParsed)
                  : null;

                return (
                  <div
                    key={patient.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover-elevate active-elevate-2 cursor-pointer"
                    onClick={() => handleOpenDetails(patient)}
                    data-testid={`card-patient-${patient.id}`}
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div className={`w-3 h-3 rounded-full ${
                        flag === 'red' ? 'bg-destructive' : 
                        flag === 'yellow' ? 'bg-yellow-500' : 
                        'bg-green-500'
                      }`} />
                      
                      <div className="flex-1">
                        <div className="font-medium">{fullName}</div>
                        <div className="text-sm text-muted-foreground">
                          {patient.diagnosisType} • Last Visit: {
                            lastVisitParsed 
                              ? `${format(lastVisitParsed, 'MM/dd/yyyy')} (${monthsSinceLast} mo ago)`
                              : 'No visit recorded'
                          }
                        </div>
                        {patient.nextVisitDate && safeParseDate(patient.nextVisitDate) && (
                          <div className="text-sm text-muted-foreground">
                            Next Visit: {format(safeParseDate(patient.nextVisitDate)!, 'MM/dd/yyyy')} • {patient.nextVisitType}
                          </div>
                        )}
                      </div>
                    </div>

                    <Button
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenActionDialog(patient);
                      }}
                      data-testid={`button-cm-action-${patient.id}`}
                    >
                      CM Action
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isActionDialogOpen} onOpenChange={setIsActionDialogOpen}>
        <DialogContent data-testid="dialog-cm-action">
          <DialogHeader>
            <DialogTitle data-testid="text-dialog-title">Record Care Manager Action</DialogTitle>
            <DialogDescription data-testid="text-patient-name">
              {actionPatient && `${actionPatient.lastName}, ${actionPatient.firstName}`}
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
                        {ACTION_TYPES.map(type => (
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
                    <FormLabel>Comment</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Enter details about this action..."
                        rows={4}
                        data-testid="textarea-action-comment"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsActionDialogOpen(false)}
                  data-testid="button-cancel-action"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit"
                  disabled={actionMutation.isPending}
                  data-testid="button-submit-action"
                >
                  {actionMutation.isPending ? 'Saving...' : 'Save Action'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <Dialog open={isDetailsModalOpen} onOpenChange={setIsDetailsModalOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Patient Details</DialogTitle>
          </DialogHeader>
          
          {selectedPatient && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Name</Label>
                  <div className="font-medium">{selectedPatient.lastName}, {selectedPatient.firstName}</div>
                </div>
                <div>
                  <Label>Patient ID</Label>
                  <div className="font-medium">{selectedPatient.id}</div>
                </div>
                <div>
                  <Label>Date of Birth</Label>
                  <div>{selectedPatient.dob && safeParseDate(selectedPatient.dob) ? format(safeParseDate(selectedPatient.dob)!, 'MM/dd/yyyy') : 'N/A'}</div>
                </div>
                <div>
                  <Label>Gender</Label>
                  <div>{selectedPatient.gender || 'N/A'}</div>
                </div>
                <div className="col-span-2">
                  <Label>Address</Label>
                  <div>{selectedPatient.address || 'N/A'}</div>
                </div>
                <div>
                  <Label>Mobile Phone</Label>
                  <div>{selectedPatient.mobilePhone || 'N/A'}</div>
                </div>
                <div>
                  <Label>Email</Label>
                  <div>{selectedPatient.email || 'N/A'}</div>
                </div>
              </div>

              <div className="border-t pt-4">
                <h3 className="font-semibold mb-2">Diagnosis & Insurance</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Diagnosis Type</Label>
                    <Badge variant={selectedPatient.diagnosisType === 'B20' ? 'destructive' : 'secondary'}>
                      {selectedPatient.diagnosisType}
                    </Badge>
                  </div>
                  <div>
                    <Label>Primary Insurance</Label>
                    <div>{selectedPatient.insurancePrimary || 'N/A'}</div>
                  </div>
                  {selectedPatient.insuranceSecondary && (
                    <div>
                      <Label>Secondary Insurance</Label>
                      <div>{selectedPatient.insuranceSecondary}</div>
                    </div>
                  )}
                </div>
              </div>

              <div className="border-t pt-4">
                <h3 className="font-semibold mb-2">Visit Information</h3>
                <div className="space-y-3">
                  {selectedPatient.lastVisitDate && (
                    <div>
                      <Label>Last Visit</Label>
                      <div>{safeParseDate(selectedPatient.lastVisitDate) ? format(safeParseDate(selectedPatient.lastVisitDate)!, 'MM/dd/yyyy') : 'N/A'} - {selectedPatient.lastVisitType || 'N/A'}</div>
                      <div className="text-sm text-muted-foreground">Provider: {selectedPatient.lastVisitProvider}</div>
                    </div>
                  )}
                  {selectedPatient.nextVisitDate && (
                    <div>
                      <Label>Next Visit</Label>
                      <div>{safeParseDate(selectedPatient.nextVisitDate) ? format(safeParseDate(selectedPatient.nextVisitDate)!, 'MM/dd/yyyy') : 'N/A'} - {selectedPatient.nextVisitType || 'N/A'}</div>
                      <div className="text-sm text-muted-foreground">Provider: {selectedPatient.nextVisitProvider}</div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button onClick={() => setIsDetailsModalOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
