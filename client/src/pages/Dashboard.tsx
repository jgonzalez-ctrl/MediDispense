import { useState, useEffect, useCallback, useMemo } from "react";
import { startOfDay } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useIsMobile } from "@/hooks/use-mobile";
import { hasCapability, canSyncSnowflake } from "@/lib/capabilities";
import {
  Package, FileText, Clock, CheckCircle, AlertTriangle, AlertCircle,
  Scan, RefreshCw, Database, Calendar, MoreVertical, Edit, Trash2, CreditCard
} from "lucide-react";
import BarcodeScanner from "@/components/BarcodeScanner";
import OrderDetailsModal from "@/components/OrderDetailsModal";
import SimpleNdcEntry from "@/components/SimpleNdcEntry";
import RoleGuide from "@/components/RoleGuide";
import PhotoCaptureModal from "@/components/PhotoCaptureModal";
import PatientIDCardModal from "@/components/PatientIDCardModal";
import MobileOrderCard from "@/components/MobileOrderCard";
// import SearchBar, { SearchFilters } from "@/components/SearchBar"; // Temporarily disabled to test infinite loop
interface SearchFilters {
  status?: string;
  dateRange?: string;
  vaccineName?: string;
}

import type { ApiOrder } from "@/api";
import { fetchOrders, scanNDC, dispense, syncSnowflake, fetchNdcStatistics, ORDER_STATUS, updateAppointment, updateComments, updateInsurance, getPatientInjectionStatus, uploadPatientPhoto, issueIdCard } from "@/api";

type Status = ApiOrder['status'];

// Rescheduled order interface for Dashboard
interface RescheduledOrder {
  id: string;
  patientId: string;
  firstName: string | null;
  lastName: string | null;
  vaccineName: string | null;
  ndc: string | null;
  status: string;
  appointmentDate: string | Date;
  orderDate: string | Date;
  provider: string | null;
  appointmentType: string | null;
  insurancePrimary: string | null;
  comments: string | null;
}

// Extract only the brand name from full medication name
// Example: "Apretude 600 mg/3 mL (200 mg/mL) IM suspension, extended release" -> "Apretude"
function getShortMedicationName(fullName: string): string {
  return fullName.split(/\s+\d/)[0].trim();
}

// Get display insurance - hides SLIDING FEE SCHEDULE and shows secondary instead
function getDisplayInsurance(primary: string | null, secondary: string | null): { primary: string; secondary: string | null } {
  const hasSlidingFee = primary && primary.includes('SLIDING FEE SCHEDULE');
  
  if (hasSlidingFee) {
    // If primary is SLIDING FEE, show secondary as primary (or BLISS CARES)
    return {
      primary: secondary || 'BLISS CARES PROGRAM',
      secondary: null // Don't show SLIDING FEE at all
    };
  }
  
  // Normal case: show as-is (or default to BLISS CARES if null)
  return {
    primary: primary || 'BLISS CARES PROGRAM',
    secondary: secondary
  };
}

interface DashboardProps {
  medicationFilter?: string;
  statusFilter?: string | string[];
}

export default function Dashboard({ medicationFilter, statusFilter }: DashboardProps = { medicationFilter: undefined, statusFilter: undefined }) {
  const [selectedOrder, setSelectedOrder] = useState<ApiOrder | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scanningOrderId, setScanningOrderId] = useState<string | null>(null);
  const [isNdcCaptureOpen, setIsNdcCaptureOpen] = useState(false);
  const [ndcCaptureOrder, setNdcCaptureOrder] = useState<ApiOrder | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeFilters, setActiveFilters] = useState<SearchFilters>({});
  const [dateFilter, setDateFilter] = useState<string>('all');
  const [insuranceFilter, setInsuranceFilter] = useState<string>('all');
  const [viewScope, setViewScope] = useState<'week' | 'nextMonth' | 'all'>('week'); // Default to week view
  
  // Appointment dialog state
  const [isAppointmentDialogOpen, setIsAppointmentDialogOpen] = useState(false);
  const [appointmentOrder, setAppointmentOrder] = useState<ApiOrder | null>(null);
  const [appointmentDate, setAppointmentDate] = useState<string>('');
  
  // Comment dialog state
  const [isCommentDialogOpen, setIsCommentDialogOpen] = useState(false);
  const [commentOrder, setCommentOrder] = useState<ApiOrder | null>(null);
  const [comment, setComment] = useState<string>('');
  const [commentAuthor, setCommentAuthor] = useState<string>('');

  // Insurance dialog state
  const [isInsuranceDialogOpen, setIsInsuranceDialogOpen] = useState(false);
  const [insuranceOrder, setInsuranceOrder] = useState<ApiOrder | null>(null);
  const [insurancePrimary, setInsurancePrimary] = useState<string>('');
  const [insuranceSecondary, setInsuranceSecondary] = useState<string>('');

  // Edit order dialog state
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editOrder, setEditOrder] = useState<ApiOrder | null>(null);
  const [editStatus, setEditStatus] = useState<Status>('pending');

  // Delete order dialog state
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deleteOrder, setDeleteOrder] = useState<ApiOrder | null>(null);

  // Role guide state
  const [isRoleGuideOpen, setIsRoleGuideOpen] = useState(false);

  // Patient ID Card state
  const [isPhotoCaptureOpen, setIsPhotoCaptureOpen] = useState(false);
  const [isIdCardModalOpen, setIsIdCardModalOpen] = useState(false);
  const [idCardOrder, setIdCardOrder] = useState<ApiOrder | null>(null);

  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { user } = useAuth();
  const isMobile = useIsMobile();

  // Show role guide automatically on first visit
  useEffect(() => {
    if (user?.id) {
      const guideKey = `role-guide-shown-${user.id}`;
      const hasSeenGuide = localStorage.getItem(guideKey);
      
      if (!hasSeenGuide) {
        setIsRoleGuideOpen(true);
      }
    }
  }, [user]);

  // Handle role guide completion - mark as shown only when user finishes all steps
  const handleRoleGuideComplete = () => {
    if (user?.id) {
      const guideKey = `role-guide-shown-${user.id}`;
      localStorage.setItem(guideKey, 'true');
    }
    setIsRoleGuideOpen(false);
  };

  // ---------- DATA ----------
  // Determine effective scope: use 'all' when searching, otherwise use viewScope
  const effectiveScope = searchQuery.trim() ? 'all' : viewScope;
  
  const { data: orders = [], isLoading, error } = useQuery<ApiOrder[]>({
    queryKey: ['orders', activeFilters.status as Status | undefined, effectiveScope],
    // When searching, fetch all orders; otherwise fetch week-scoped
    queryFn: () => fetchOrders(activeFilters.status as Status | undefined, effectiveScope),
    refetchInterval: 60000, // Reduced frequency to prevent excessive re-renders
  });

  const { data: ndcStats } = useQuery({
    queryKey: ['ndc-statistics'],
    queryFn: fetchNdcStatistics,
    refetchInterval: 300000, // Refresh every 5 minutes
  });

  const { data: injectionStatus = {} } = useQuery({
    queryKey: ['patient-injection-status'],
    queryFn: getPatientInjectionStatus,
    refetchInterval: 60000, // Refresh every minute
  });

  // Rescheduled orders query
  const { data: allRescheduledOrders = [], isLoading: isLoadingRescheduled } = useQuery<RescheduledOrder[]>({
    queryKey: ['/api/front-desk/rescheduled'],
  });

  // Filter rescheduled orders by scope (week/nextMonth/all)
  const rescheduledOrders = useMemo(() => {
    if (viewScope === 'all') {
      return allRescheduledOrders;
    }
    
    const today = new Date();
    
    if (viewScope === 'week') {
      // Calculate week boundaries (Monday to Sunday)
      const dayOfWeek = today.getDay(); // 0 = Sunday, 1 = Monday, ...
      const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - daysToMonday);
      weekStart.setHours(0, 0, 0, 0);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 7);
      weekEnd.setHours(0, 0, 0, 0);
      
      return allRescheduledOrders.filter(order => {
        if (!order.appointmentDate) return false;
        const apptDate = new Date(order.appointmentDate);
        apptDate.setHours(0, 0, 0, 0);
        return apptDate >= weekStart && apptDate < weekEnd;
      });
    }
    
    if (viewScope === 'nextMonth') {
      // Calculate next month boundaries
      const nextMonthStart = new Date(today.getFullYear(), today.getMonth() + 1, 1);
      nextMonthStart.setHours(0, 0, 0, 0);
      const nextMonthEnd = new Date(today.getFullYear(), today.getMonth() + 2, 1);
      nextMonthEnd.setHours(0, 0, 0, 0);
      
      return allRescheduledOrders.filter(order => {
        if (!order.appointmentDate) return false;
        const apptDate = new Date(order.appointmentDate);
        apptDate.setHours(0, 0, 0, 0);
        return apptDate >= nextMonthStart && apptDate < nextMonthEnd;
      });
    }
    
    return allRescheduledOrders;
  }, [allRescheduledOrders, viewScope]);

  // ---------- MUTATIONS ----------
  const scanMutation = useMutation({
    mutationFn: (vars: { id: string; ndc: string }) => scanNDC(vars.id, vars.ndc),
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      toast({ title: "NDC registered", description: "Order updated successfully." });
    },
    onError: (e: any) => {
      toast({ title: "NDC scan error", description: e.message, variant: "destructive" });
    },
  });

  const dispenseMutation = useMutation({
    mutationFn: (vars: { id: string; ndc: string }) => {
      console.log('[DISPENSE] Attempting dispense:', { orderId: vars.id, ndc: vars.ndc, userRole: user?.role });
      return dispense(vars.id, vars.ndc);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      toast({ title: "Dispensed", description: `Order has been marked as ${ORDER_STATUS.DISPENSED}.` });
    },
    onError: (e: any) => {
      console.error('[DISPENSE ERROR]', { error: e.message, userRole: user?.role });
      toast({ title: "Dispensing error", description: e.message, variant: "destructive" });
    },
  });

  const syncMutation = useMutation({
    mutationFn: () => syncSnowflake(),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['medications'] });
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      toast({ 
        title: "Synchronization completed", 
        description: `${res.synced} orders saved to local database. Medications: ${res.medicationsCreated}, Inventory: ${res.inventoryItemsCreated}` 
      });
    },
    onError: (e: any) => {
      toast({ title: "Synchronization error", description: e.message ?? "Could not synchronize", variant: "destructive" });
    },
  });

  const appointmentMutation = useMutation({
    mutationFn: (vars: { orderId: string; appointmentDate: string | null }) => 
      updateAppointment(vars.orderId, vars.appointmentDate),
    onSuccess: () => {
      queryClient.refetchQueries({ queryKey: ['orders'] });
      toast({ title: "Appointment updated", description: "Appointment date has been set successfully." });
      setIsAppointmentDialogOpen(false);
      setAppointmentOrder(null);
      setAppointmentDate('');
    },
    onError: (e: any) => {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    },
  });

  const commentMutation = useMutation({
    mutationFn: (vars: { orderId: string; comments: string; author: string }) =>
      updateComments(vars.orderId, vars.comments, vars.author),
    onSuccess: () => {
      queryClient.refetchQueries({ queryKey: ['orders'] });
      toast({ title: "Comment added", description: "Comment has been saved successfully." });
      setIsCommentDialogOpen(false);
      setCommentOrder(null);
      setComment('');
      setCommentAuthor('');
    },
    onError: (e: any) => {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    },
  });

  const insuranceMutation = useMutation({
    mutationFn: (vars: { orderId: string; insurancePrimary: string | null; insuranceSecondary: string | null }) =>
      updateInsurance(vars.orderId, vars.insurancePrimary, vars.insuranceSecondary),
    onSuccess: () => {
      queryClient.refetchQueries({ queryKey: ['orders'] });
      toast({ title: "Insurance updated", description: "Insurance information has been saved successfully." });
      setIsInsuranceDialogOpen(false);
      setInsuranceOrder(null);
      setInsurancePrimary('');
      setInsuranceSecondary('');
    },
    onError: (e: any) => {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    },
  });

  const editOrderMutation = useMutation({
    mutationFn: async (vars: { orderId: string; status: Status }) => {
      const response = await fetch(`/api/orders/${vars.orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status: vars.status }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update order');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.refetchQueries({ queryKey: ['orders'] });
      toast({ title: "Order updated", description: "Order has been updated successfully." });
      setIsEditDialogOpen(false);
      setEditOrder(null);
    },
    onError: (e: any) => {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    },
  });

  const deleteOrderMutation = useMutation({
    mutationFn: async (orderId: string) => {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete order');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.refetchQueries({ queryKey: ['orders'] });
      toast({ title: "Order deleted", description: "Order has been deleted successfully." });
      setIsDeleteDialogOpen(false);
      setDeleteOrder(null);
    },
    onError: (e: any) => {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    },
  });

  const bulkUpdatePendingMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/orders/bulk-update-pending', {
        method: 'POST',
        credentials: 'include',
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to bulk update pending orders');
      }
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.refetchQueries({ queryKey: ['orders'] });
      toast({ 
        title: "Bulk update completed", 
        description: `${data.updatedCount} orders updated from Pending to In Process.` 
      });
    },
    onError: (e: any) => {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    },
  });

  const cleanupDuplicatesMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/orders/cleanup-duplicates', {
        method: 'POST',
        credentials: 'include',
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to cleanup duplicates');
      }
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.refetchQueries({ queryKey: ['orders'] });
      toast({ 
        title: "Cleanup completed", 
        description: `${data.duplicatesRemoved} duplicate orders removed.` 
      });
    },
    onError: (e: any) => {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    },
  });

  // ---------- DATE FILTERING HELPER ----------
  const getDateFilterRange = (filter: string) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    switch (filter) {
      case 'today':
        return { start: today, end: new Date(today.getTime() + 24 * 60 * 60 * 1000) };
      case 'week':
        const startOfWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
        return { start: startOfWeek, end: now };
      case 'month':
        const startOfMonth = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
        return { start: startOfMonth, end: now };
      case '3months':
        const start3Months = new Date(today.getTime() - 90 * 24 * 60 * 60 * 1000);
        return { start: start3Months, end: now };
      case '6months':
        const start6Months = new Date(today.getTime() - 180 * 24 * 60 * 60 * 1000);
        return { start: start6Months, end: now };
      default:
        return null;
    }
  };

  // ---------- FILTERING ----------
  const filteredOrders = useMemo(() => {
    const q = (searchQuery || "").toLowerCase();
    const dateRange = getDateFilterRange(dateFilter);
    
    return (orders || []).filter(o => {
      // Role-based filter for Nurse: only show orders with scheduled appointments
      if (user?.role === 'nurse' && !o.appointmentDate) {
        return false;
      }
      
      // Role-based filter for Front Desk: only show orders with status "prepared" (Ready to Schedule) OR with comments (WITH COMMENTS)
      // BUT exclude orders that already have appointments scheduled (appointmentDate is set)
      if (user?.role === 'front_desk') {
        const hasComments = o.comments && o.comments.trim().length > 0;
        const isReadyToSchedule = o.status === 'prepared';
        const hasAppointment = o.appointmentDate !== null;
        
        // Don't show if order already has an appointment scheduled
        if (hasAppointment) {
          return false;
        }
        
        // Only show if has comments OR is ready to schedule
        if (!hasComments && !isReadyToSchedule) {
          return false;
        }
      }
      
      // Text search filter
      const matchesSearch = !q || (
        (o.vaccineName || "").toLowerCase().includes(q) ||
        (o.ndc || "").toLowerCase().includes(q) ||
        (o.patientId || "").toLowerCase().includes(q)
      );
      
      // Date filter
      const matchesDate = !dateRange || (
        new Date(o.orderDate) >= dateRange.start && 
        new Date(o.orderDate) <= dateRange.end
      );
      
      // Medication filter (from route params)
      const matchesMedication = !medicationFilter || 
        (o.vaccineName || "").toLowerCase().includes(medicationFilter.toLowerCase());
      
      // Status filter (from route params) - can be string or array
      const matchesStatus = !statusFilter || 
        (Array.isArray(statusFilter) ? statusFilter.includes(o.status) : o.status === statusFilter);
      
      // Insurance filter
      const matchesInsurance = (() => {
        if (insuranceFilter === 'all') return true;
        
        const hasSlidingFee = o.insurancePrimary && o.insurancePrimary.includes('SLIDING FEE SCHEDULE');
        const isBlissCares = o.insurancePrimary === 'BLISS CARES PROGRAM';
        const isSelfPay = o.insurancePrimary === '*SELF PAY*';
        const noInsurance = !o.insurancePrimary || isBlissCares || isSelfPay;
        const hasInsurance = o.insurancePrimary && !hasSlidingFee && !isBlissCares && !isSelfPay;
        
        if (insuranceFilter === 'has_insurance') return hasInsurance;
        if (insuranceFilter === 'no_insurance') return noInsurance;
        if (insuranceFilter === 'sliding_fee') return hasSlidingFee;
        
        return true;
      })();
      
      return matchesSearch && matchesDate && matchesMedication && matchesStatus && matchesInsurance;
    });
  }, [orders, searchQuery, dateFilter, medicationFilter, statusFilter, insuranceFilter, user]);

  // ---------- HANDLERS ----------
  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  const handleFilterChange = useCallback((filters: SearchFilters) => {
    setActiveFilters(filters);
  }, []);

  const handleScan = (orderId: string) => {
    setScanningOrderId(orderId);
    setIsScannerOpen(true);
  };

  const handleScanSuccess = (ndc: string) => {
    if (scanningOrderId == null) return;
    scanMutation.mutate({ id: scanningOrderId, ndc });
    setIsScannerOpen(false);
    setScanningOrderId(null);
  };

  const handleNdcCapture = (order: ApiOrder) => {
    setNdcCaptureOrder(order);
    setIsNdcCaptureOpen(true);
  };

  const handleNdcCaptureSuccess = (updatedOrder: ApiOrder) => {
    queryClient.invalidateQueries({ queryKey: ['orders'] });
    setIsNdcCaptureOpen(false);
    setNdcCaptureOrder(null);
  };

  const handleDispense = (order: ApiOrder) => {
    console.log('[DISPENSE] handleDispense called:', { orderId: order.id, ndc: order.ndc, status: order.status, userRole: user?.role });
    
    if (!order.ndc) {
      console.log('[DISPENSE] Blocked - no NDC assigned');
      toast({ 
        title: "NDC Required", 
        description: "This order needs an NDC code assigned before dispensing. Please assign an NDC first.",
        variant: "destructive" 
      });
      return;
    }
    
    if (order.status !== 'prepared') {
      console.log('[DISPENSE] Warning - order not in prepared status:', order.status);
      toast({ 
        title: "Order Not Ready", 
        description: `Order must be in 'prepared' status to dispense. Current status: ${order.status}`,
        variant: "destructive" 
      });
      return;
    }
    
    dispenseMutation.mutate({ id: order.id, ndc: order.ndc });
  };

  const handleOpenAppointmentDialog = (order: ApiOrder) => {
    setAppointmentOrder(order);
    setAppointmentDate(order.appointmentDate ? new Date(order.appointmentDate).toISOString().split('T')[0] : '');
    setIsAppointmentDialogOpen(true);
  };

  const handleSaveAppointment = () => {
    if (!appointmentOrder) return;
    
    // Normalize date to noon to avoid timezone issues
    let normalizedDate = null;
    if (appointmentDate) {
      const date = new Date(appointmentDate + 'T12:00:00');
      normalizedDate = date.toISOString();
    }
    
    appointmentMutation.mutate({
      orderId: appointmentOrder.id,
      appointmentDate: normalizedDate,
    });
  };

  const handleOpenCommentDialog = (order: ApiOrder) => {
    setCommentOrder(order);
    setComment(order.comments || '');
    setCommentAuthor('');
    setIsCommentDialogOpen(true);
  };

  const handleSaveComment = () => {
    if (!commentOrder || !commentAuthor.trim()) {
      toast({ title: "Error", description: "Author name is required.", variant: "destructive" });
      return;
    }
    commentMutation.mutate({
      orderId: commentOrder.id,
      comments: comment,
      author: commentAuthor,
    });
  };

  const handleOpenInsuranceDialog = (order: ApiOrder) => {
    setInsuranceOrder(order);
    setInsurancePrimary(order.insurancePrimary || '');
    setInsuranceSecondary(order.insuranceSecondary || '');
    setIsInsuranceDialogOpen(true);
  };

  const handleSaveInsurance = () => {
    if (!insuranceOrder) return;
    insuranceMutation.mutate({
      orderId: insuranceOrder.id,
      insurancePrimary: insurancePrimary.trim() || null,
      insuranceSecondary: insuranceSecondary.trim() || null,
    });
  };

  const handleOpenEditDialog = (order: ApiOrder) => {
    setEditOrder(order);
    setEditStatus(order.status);
    setIsEditDialogOpen(true);
  };

  const handleSaveEdit = () => {
    if (!editOrder) return;
    editOrderMutation.mutate({
      orderId: editOrder.id,
      status: editStatus,
    });
  };

  const handleOpenDeleteDialog = (order: ApiOrder) => {
    setDeleteOrder(order);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!deleteOrder) return;
    deleteOrderMutation.mutate(deleteOrder.id);
  };

  const handleViewDetails = (order: ApiOrder) => {
    setSelectedOrder(order);
    setIsDetailsModalOpen(true);
  };

  // Patient ID Card handlers
  const handleOpenPrintIdCard = (order: ApiOrder) => {
    setIdCardOrder(order);
    
    // If patient already has a photo, show ID card directly
    if (order.patientPhoto) {
      setIsIdCardModalOpen(true);
    } else {
      // Otherwise, open photo capture first
      setIsPhotoCaptureOpen(true);
    }
  };

  const handlePhotoCapture = async (photoData: string) => {
    if (!idCardOrder) return;

    try {
      await uploadPatientPhoto(idCardOrder.id, photoData);
      
      // Refresh orders to get updated photo
      await queryClient.invalidateQueries({ queryKey: ['orders'] });
      
      toast({
        title: "Photo Uploaded",
        description: "Patient photo has been saved successfully."
      });

      // Close photo capture and open ID card modal
      setIsPhotoCaptureOpen(false);
      setIsIdCardModalOpen(true);
    } catch (error: any) {
      toast({
        title: "Upload Failed",
        description: error.message || "Failed to upload patient photo",
        variant: "destructive"
      });
    }
  };

  const handleCloseIdCardModal = async () => {
    if (idCardOrder) {
      try {
        // Mark ID card as issued
        await issueIdCard(idCardOrder.id);
        
        // Refresh orders
        await queryClient.invalidateQueries({ queryKey: ['orders'] });
        
        toast({
          title: "ID Card Issued",
          description: `ID card for ${idCardOrder.firstName} ${idCardOrder.lastName} has been issued.`
        });
      } catch (error: any) {
        console.error("Error issuing ID card:", error);
      }
    }
    
    setIsIdCardModalOpen(false);
    setIdCardOrder(null);
  };

  // ---------- STATS ----------
  const stats = {
    totalOrders: orders.length,
    pending: orders.filter(o => o.status === ORDER_STATUS.PENDING).length,
    inProcess: orders.filter(o => o.status === ORDER_STATUS.IN_PROCESS).length,
    dispensed: orders.filter(o => o.status === ORDER_STATUS.DISPENSED).length,
    preparedToday: orders.filter(o =>
      o.status === ORDER_STATUS.IN_PROCESS &&
      new Date(o.orderDate).toDateString() === new Date().toDateString()
    ).length,
  };

  const StatCard = ({ title, value, icon: Icon, color, bgColor, subtitle, ...props }:
    { title: string; value: number | string; icon: any; color: string; bgColor: string; subtitle?: string; } & React.HTMLAttributes<HTMLDivElement>) => (
    <Card className="hover-elevate" {...props}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className={`p-2 rounded-md ${bgColor}`}>
          <Icon className={`h-4 w-4 ${color}`} />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {subtitle && <div className="text-xs text-muted-foreground mt-1">{subtitle}</div>}
      </CardContent>
    </Card>
  );

  // ---------- UI ----------
  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full" data-testid="page-dashboard">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Pharmacy Dashboard</h1>
          <p className="text-muted-foreground">
            Local management + Snowflake synchronization
          </p>
        </div>
        {!isMobile && (
          <div className="flex gap-2">
            {user?.role === 'admin' && (
              <>
                <Button
                  onClick={() => bulkUpdatePendingMutation.mutate()}
                  variant="outline"
                  disabled={bulkUpdatePendingMutation.isPending}
                  className="flex items-center gap-2"
                  data-testid="button-bulk-update-pending"
                >
                  {bulkUpdatePendingMutation.isPending ? <RefreshCw className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4" />}
                  Pending → In Process
                </Button>
                <Button
                  onClick={() => cleanupDuplicatesMutation.mutate()}
                  variant="outline"
                  disabled={cleanupDuplicatesMutation.isPending}
                  className="flex items-center gap-2"
                  data-testid="button-cleanup-duplicates"
                >
                  {cleanupDuplicatesMutation.isPending ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                  Remove Duplicates
                </Button>
              </>
            )}
            {canSyncSnowflake(user?.role) && (
              <Button
                onClick={() => syncMutation.mutate()}
                variant="outline"
                disabled={syncMutation.isPending}
                className="flex items-center gap-2"
                data-testid="button-sync-snowflake"
              >
                {syncMutation.isPending ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Database className="h-4 w-4" />}
                Synchronize
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Stats - Hidden on mobile */}
      {!isMobile && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          <StatCard title="Total Orders" value={stats.totalOrders} icon={FileText} color="text-blue-600" bgColor="bg-blue-100 dark:bg-blue-900/20" />
          <StatCard title="Pending" value={stats.pending} icon={Clock} color="text-amber-600" bgColor="bg-amber-100 dark:bg-amber-900/20" />
          <StatCard title="In Process" value={stats.inProcess} icon={Package} color="text-cyan-600" bgColor="bg-cyan-100 dark:bg-cyan-900/20" />
          <StatCard title="Dispensed" value={stats.dispensed} icon={CheckCircle} color="text-green-600" bgColor="bg-green-100 dark:bg-green-900/20" />
          <StatCard 
            title="NDC Assigned" 
            value={ndcStats ? `${ndcStats.medicationsWithNdc}/${ndcStats.totalMedications}` : "0/0"}
            subtitle={ndcStats ? `${ndcStats.percentageAssigned}% assigned` : "0% assigned"}
            icon={Database}
            color="text-purple-600" 
            bgColor="bg-purple-100 dark:bg-purple-900/20"
            data-testid="stat-ndc-assigned"
          />
        </div>
      )}

      {/* Filters - Hidden on mobile */}
      {!isMobile && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Orders
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Search and Date Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <label htmlFor="search-input" className="block text-sm font-medium mb-2">
                  Search Orders
                </label>
                <input
                  id="search-input"
                  type="text"
                  placeholder="Search by Patient ID, NDC, or Medication..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  data-testid="input-search-orders"
                />
              </div>
              <div className="sm:w-48">
                <label htmlFor="date-filter" className="block text-sm font-medium mb-2">
                  Filter by Period
                </label>
                <Select value={dateFilter} onValueChange={setDateFilter}>
                  <SelectTrigger id="date-filter" data-testid="select-date-filter">
                    <Calendar className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="Select period" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All dates</SelectItem>
                    <SelectItem value="today">Today</SelectItem>
                    <SelectItem value="week">Last week</SelectItem>
                    <SelectItem value="month">Last month</SelectItem>
                    <SelectItem value="3months">Last 3 months</SelectItem>
                    <SelectItem value="6months">Last 6 months</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="sm:w-48">
                <label htmlFor="insurance-filter" className="block text-sm font-medium mb-2">
                  Insurance Type
                </label>
                <Select value={insuranceFilter} onValueChange={setInsuranceFilter}>
                  <SelectTrigger id="insurance-filter" data-testid="select-insurance-filter">
                    <Package className="h-4 w-4 mr-2" />
                    <SelectValue placeholder="All types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All types</SelectItem>
                    <SelectItem value="has_insurance">Has Insurance</SelectItem>
                    <SelectItem value="no_insurance">No Insurance</SelectItem>
                    <SelectItem value="sliding_fee">Sliding Fee Schedule</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-4">
                <p className="text-sm text-muted-foreground">
                  Showing {filteredOrders.length} of {orders.length} orders
                </p>
                <div className="flex items-center gap-2 border rounded-md p-1 bg-muted/50">
                  <Button
                    variant={viewScope === 'week' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewScope('week')}
                    className="h-7 px-3"
                    data-testid="button-view-week"
                  >
                    <Calendar className="h-3 w-3 mr-1" />
                    This Week
                  </Button>
                  <Button
                    variant={viewScope === 'nextMonth' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewScope('nextMonth')}
                    className="h-7 px-3"
                    data-testid="button-view-next-month"
                  >
                    <Calendar className="h-3 w-3 mr-1" />
                    Next Month
                  </Button>
                  <Button
                    variant={viewScope === 'all' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewScope('all')}
                    className="h-7 px-3"
                    data-testid="button-view-all"
                  >
                    All
                  </Button>
                </div>
                {searchQuery.trim() && viewScope !== 'all' && (
                  <span className="text-xs text-muted-foreground italic">
                    Searching all data...
                  </span>
                )}
              </div>
              <div className="flex gap-2">
                <Badge variant="secondary">PENDING: {filteredOrders.filter(o => o.status === ORDER_STATUS.PENDING).length}</Badge>
                <Badge variant="secondary">IN_PROCESS: {filteredOrders.filter(o => o.status === ORDER_STATUS.IN_PROCESS).length}</Badge>
                <Badge variant="secondary">DISPENSED: {filteredOrders.filter(o => o.status === ORDER_STATUS.DISPENSED).length}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Patients with Appointments Not Dispensed Section */}
      <Card className="border-orange-200 dark:border-orange-800">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Clock className="h-5 w-5 text-orange-600" />
            Pending Dispense - {viewScope === 'week' ? 'This Week' : viewScope === 'nextMonth' ? 'Next Month' : 'All'} {!isLoadingRescheduled && `(${rescheduledOrders.length})`}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoadingRescheduled ? (
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
              <span className="ml-2 text-muted-foreground">Loading...</span>
            </div>
          ) : rescheduledOrders.length === 0 ? (
            <div className="text-center py-6 text-muted-foreground">
              <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-500" />
              All scheduled patients have been dispensed
            </div>
          ) : (
            <div className="overflow-x-auto max-h-64">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-background border-b">
                  <tr>
                    <th className="text-left p-2">Appointment</th>
                    <th className="text-left p-2">Patient ID</th>
                    <th className="text-left p-2">Name</th>
                    <th className="text-left p-2">Medication</th>
                    <th className="text-left p-2">Appt Type</th>
                    <th className="text-left p-2">Provider</th>
                    <th className="text-left p-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {rescheduledOrders.map((order) => {
                    const apptDate = order.appointmentDate ? new Date(order.appointmentDate) : null;
                    const today = startOfDay(new Date());
                    const isPast = apptDate ? startOfDay(apptDate) < today : false;
                    return (
                      <tr key={order.id} className={isPast ? "bg-red-50 dark:bg-red-900/20" : ""}>
                        <td className="p-2">
                          <span className={isPast ? "text-destructive font-semibold" : ""}>
                            {apptDate ? apptDate.toLocaleDateString() : "—"}
                          </span>
                          {isPast && (
                            <Badge variant="destructive" className="ml-2 text-xs">
                              <AlertTriangle className="h-3 w-3 mr-1" />
                              Overdue
                            </Badge>
                          )}
                        </td>
                        <td className="p-2 font-mono">{order.patientId}</td>
                        <td className="p-2">{order.firstName} {order.lastName}</td>
                        <td className="p-2">{order.vaccineName ? getShortMedicationName(order.vaccineName) : "—"}</td>
                        <td className="p-2">{order.appointmentType || "—"}</td>
                        <td className="p-2">{order.provider || "—"}</td>
                        <td className="p-2">
                          <Badge variant="secondary" className="text-xs">{order.status}</Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Orders List - Desktop Table / Mobile Cards */}
      {isMobile ? (
        /* Mobile View - Cards */
        <div className="space-y-3">
          {filteredOrders.map((o) => {
            // Define status colors
            const statusColors: Record<string, string> = {
              pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/20 dark:text-amber-400',
              in_process: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400',
              prepared: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400',
              dispensed: 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400',
            };

            const statusBadgeClass = o.status === 'dispensed'
              ? statusColors[o.status] || ''
              : o.comments 
              ? 'bg-red-500 text-white hover:bg-red-600' 
              : o.appointmentDate 
              ? 'bg-green-500 text-white hover:bg-green-600' 
              : statusColors[o.status] || '';

            return (
              <MobileOrderCard
                key={o.id}
                order={o}
                statusBadgeClass={statusBadgeClass}
                injectionStatus={injectionStatus}
                user={user}
                hasCapability={hasCapability}
                onNdcCapture={handleNdcCapture}
                onDispense={handleDispense}
                onViewDetails={handleViewDetails}
                onSetAppointment={handleOpenAppointmentDialog}
                onAddComment={handleOpenCommentDialog}
                onEditInsurance={handleOpenInsuranceDialog}
                onEditOrder={handleOpenEditDialog}
                onPrintId={handleOpenPrintIdCard}
                onDelete={handleOpenDeleteDialog}
                getShortMedicationName={getShortMedicationName}
                getDisplayInsurance={getDisplayInsurance}
              />
            );
          })}
          {filteredOrders.length === 0 && (
            <Card>
              <CardContent className="p-8 text-center">
                <div className="flex flex-col items-center gap-4">
                  <Package className="h-12 w-12 text-muted-foreground" />
                  <div>
                    <h3 className="text-lg font-semibold">No orders found</h3>
                    <p className="text-muted-foreground">
                      Adjust filters or synchronize with Snowflake.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      ) : (
        /* Desktop View - Table */
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full border-separate border-spacing-0">
              <thead className="sticky top-0 bg-background">
                <tr className="border-b">
                  <th className="text-left p-3">Patient ID</th>
                  <th className="text-left p-3">Medication</th>
                  <th className="text-left p-3">Refills</th>
                  {viewScope === 'week' || viewScope === 'nextMonth' ? (
                    <th className="text-left p-3">Appointment</th>
                  ) : (
                    <th className="text-left p-3">Created</th>
                  )}
                  <th className="text-left p-3">Prescriber</th>
                  <th className="text-left p-3">Insurance</th>
                  <th className="text-left p-3">NDC</th>
                  <th className="text-left p-3">Status</th>
                  <th className="text-left p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((o) => {
                  // Define status colors
                  const statusColors: Record<string, string> = {
                    pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/20 dark:text-amber-400',
                    in_process: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400',
                    prepared: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400',
                    dispensed: 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400',
                  };
                  
                  // Badge color logic: dispensed status takes priority over comments/appointments
                  const statusBadgeClass = o.status === 'dispensed'
                    ? statusColors[o.status] || ''
                    : o.comments 
                    ? 'bg-red-500 text-white hover:bg-red-600' 
                    : o.appointmentDate 
                    ? 'bg-green-500 text-white hover:bg-green-600' 
                    : statusColors[o.status] || '';
                  
                  return (
                  <tr 
                    key={o.id} 
                    className="border-b"
                  >
                    <td className="p-3 font-mono text-sm">{o.patientId}</td>
                    <td className="p-3">{getShortMedicationName(o.vaccineName)}</td>
                    <td className="p-3">
                      <Badge variant="outline">{o.refills || 0}</Badge>
                    </td>
                    <td className="p-3">
                      {viewScope === 'week' || viewScope === 'nextMonth' ? (
                        o.appointmentDate ? new Date(o.appointmentDate).toLocaleDateString() : '—'
                      ) : (
                        new Date(o.orderDate).toLocaleString()
                      )}
                    </td>
                    <td className="p-3">{o.prescriber || ''}</td>
                    <td className="p-3">
                      {(() => {
                        const displayInsurance = getDisplayInsurance(
                          o.insurancePrimary || null, 
                          o.insuranceSecondary || null
                        );
                        return (
                          <div className="text-sm max-w-[200px]">
                            <div className="font-medium truncate" title={displayInsurance.primary}>
                              {displayInsurance.primary}
                            </div>
                            {displayInsurance.secondary && (
                              <div className="text-muted-foreground text-xs truncate" title={displayInsurance.secondary}>
                                {displayInsurance.secondary}
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </td>
                    <td className="p-3">{o.ndc || '—'}</td>
                    <td className="p-3">
                      <div className="flex flex-col gap-1">
                        <Badge className={statusBadgeClass}>
                          {o.status === 'dispensed' ? (
                            'DISPENSED'
                          ) : o.comments ? (
                            <>
                              <FileText className="h-3 w-3 mr-1" />
                              WITH COMMENTS
                            </>
                          ) : o.appointmentDate ? (
                            <>
                              <Calendar className="h-3 w-3 mr-1" />
                              SCHEDULED
                            </>
                          ) : o.status === 'prepared' ? (
                            'Ready to Schedule'
                          ) : (
                            o.status
                          )}
                        </Badge>
                        {injectionStatus[o.patientId]?.hasUpcoming && (
                          <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-300 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-700">
                            <Clock className="h-3 w-3 mr-1" />
                            Injection Due Soon
                          </Badge>
                        )}
                        {injectionStatus[o.patientId]?.hasMissed && (
                          <Badge variant="outline" className="text-xs bg-red-50 text-red-700 border-red-300 dark:bg-red-900/20 dark:text-red-400 dark:border-red-700">
                            <AlertCircle className="h-3 w-3 mr-1" />
                            Missed Injection
                          </Badge>
                        )}
                        {o.careManagerComment && (
                          <div className={`text-xs p-2 rounded border max-w-[250px] ${o.isUrgent ? 'bg-red-100 text-red-800 border-red-400 dark:bg-red-900/30 dark:text-red-300 dark:border-red-600' : 'bg-amber-50 text-amber-700 border-amber-300 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-700'}`}>
                            <div className="flex items-center gap-1 font-semibold mb-1">
                              {o.isUrgent ? (
                                <>
                                  <AlertCircle className="h-3 w-3" />
                                  URGENT - Care Manager
                                </>
                              ) : (
                                <>
                                  <FileText className="h-3 w-3" />
                                  Care Manager
                                </>
                              )}
                            </div>
                            <p className="break-words">{o.careManagerComment}</p>
                            {o.careManagerCommentBy && (
                              <p className="text-[10px] opacity-75 mt-1">
                                por {o.careManagerCommentBy} - {o.careManagerCommentType?.replace(/_/g, ' ')}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="flex gap-2 items-center">
                        {hasCapability(user?.role, 'addNdc') && (
                          <Button variant="secondary" size="sm" onClick={() => handleNdcCapture(o)} data-testid={`button-ndc-capture-${o.id}`}>
                            <CheckCircle className="h-4 w-4 mr-1" /> Confirm
                          </Button>
                        )}
                        {hasCapability(user?.role, 'dispense') && (
                          <Button variant="default" size="sm" onClick={() => handleDispense(o)}>
                            Dispense
                          </Button>
                        )}
                        <Button variant="outline" size="sm" onClick={() => handleViewDetails(o)}>
                          Details
                        </Button>
                        {(hasCapability(user?.role, 'setAppointment') || hasCapability(user?.role, 'addComment') || hasCapability(user?.role, 'editInsurance') || hasCapability(user?.role, 'editOrder') || hasCapability(user?.role, 'deleteOrder') || user?.role === 'care_manager') && (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" data-testid={`button-menu-${o.id}`}>
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              {hasCapability(user?.role, 'setAppointment') && (
                                <DropdownMenuItem onClick={() => handleOpenAppointmentDialog(o)} data-testid={`menu-appointment-${o.id}`}>
                                  <Calendar className="h-4 w-4 mr-2" />
                                  Set Appointment
                                </DropdownMenuItem>
                              )}
                              {hasCapability(user?.role, 'addComment') && (
                                <DropdownMenuItem onClick={() => handleOpenCommentDialog(o)} data-testid={`menu-comment-${o.id}`}>
                                  <FileText className="h-4 w-4 mr-2" />
                                  Add Comment
                                </DropdownMenuItem>
                              )}
                              {hasCapability(user?.role, 'editInsurance') && (
                                <DropdownMenuItem onClick={() => handleOpenInsuranceDialog(o)} data-testid={`menu-insurance-${o.id}`}>
                                  <FileText className="h-4 w-4 mr-2" />
                                  Edit Insurance
                                </DropdownMenuItem>
                              )}
                              {hasCapability(user?.role, 'editOrder') && (
                                <DropdownMenuItem onClick={() => handleOpenEditDialog(o)} data-testid={`menu-edit-${o.id}`}>
                                  <Edit className="h-4 w-4 mr-2" />
                                  Edit Order
                                </DropdownMenuItem>
                              )}
                              {(user?.role === 'care_manager' || user?.role === 'admin') && (
                                <DropdownMenuItem onClick={() => handleOpenPrintIdCard(o)} data-testid={`menu-print-id-${o.id}`}>
                                  <CreditCard className="h-4 w-4 mr-2" />
                                  Print ID
                                </DropdownMenuItem>
                              )}
                              {hasCapability(user?.role, 'deleteOrder') && (
                                <DropdownMenuItem onClick={() => handleOpenDeleteDialog(o)} data-testid={`menu-delete-${o.id}`} className="text-red-600 dark:text-red-400">
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Delete Order
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </div>
                    </td>
                  </tr>
                );
                })}
                {filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan={9} className="p-8 text-center">
                      <div className="flex flex-col items-center gap-4">
                        <Package className="h-12 w-12 text-muted-foreground" />
                        <div>
                          <h3 className="text-lg font-semibold">No orders found</h3>
                          <p className="text-muted-foreground">
                            Adjust filters or synchronize with Snowflake.
                          </p>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
      )}

      {/* Modals */}
      <BarcodeScanner
        isOpen={isScannerOpen}
        onClose={() => { setIsScannerOpen(false); setScanningOrderId(null); }}
        onScanSuccess={handleScanSuccess}
        expectedNdc={scanningOrderId ? orders.find(o => o.id === scanningOrderId)?.ndc ?? undefined : undefined}
        orderId={scanningOrderId?.toString() || ''}
      />

      <OrderDetailsModal
        order={selectedOrder as any}
        isOpen={isDetailsModalOpen}
        onClose={() => { setIsDetailsModalOpen(false); setSelectedOrder(null); }}
        onScan={(id: string) => handleScan(id)}
        onDispense={(orderId: string) => {
          const order = orders.find(o => o.id === orderId);
          if (order) handleDispense(order);
        }}
      />

      {ndcCaptureOrder && (
        <SimpleNdcEntry
          order={ndcCaptureOrder}
          isOpen={isNdcCaptureOpen}
          onClose={() => { setIsNdcCaptureOpen(false); setNdcCaptureOrder(null); }}
          onSuccess={handleNdcCaptureSuccess}
          pharmacistId={`pharmacist-${Date.now()}`} // Generate unique ID for audit trail
        />
      )}

      {/* Appointment Dialog */}
      <Dialog open={isAppointmentDialogOpen} onOpenChange={setIsAppointmentDialogOpen}>
        <DialogContent data-testid="dialog-appointment">
          <DialogHeader>
            <DialogTitle>Set Appointment Date</DialogTitle>
            <DialogDescription>
              Assign an appointment date for patient {appointmentOrder?.patientId}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="appointment-date">Appointment Date</Label>
              <Input
                id="appointment-date"
                type="date"
                value={appointmentDate}
                onChange={(e) => setAppointmentDate(e.target.value)}
                data-testid="input-appointment-date"
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsAppointmentDialogOpen(false)}
              data-testid="button-cancel-appointment"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSaveAppointment}
              disabled={appointmentMutation.isPending}
              data-testid="button-save-appointment"
            >
              {appointmentMutation.isPending ? 'Saving...' : 'Save Appointment'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Comment Dialog */}
      <Dialog open={isCommentDialogOpen} onOpenChange={setIsCommentDialogOpen}>
        <DialogContent data-testid="dialog-comment">
          <DialogHeader>
            <DialogTitle>Add Comment</DialogTitle>
            <DialogDescription>
              Add a comment for patient {commentOrder?.patientId}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="comment-author">Your Name</Label>
              <Input
                id="comment-author"
                type="text"
                placeholder="Enter your name"
                value={commentAuthor}
                onChange={(e) => setCommentAuthor(e.target.value)}
                data-testid="input-comment-author"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="comment-text">Comment</Label>
              <Textarea
                id="comment-text"
                placeholder="Enter your comment here..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={4}
                data-testid="textarea-comment"
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsCommentDialogOpen(false)}
              data-testid="button-cancel-comment"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSaveComment}
              disabled={commentMutation.isPending}
              data-testid="button-save-comment"
            >
              {commentMutation.isPending ? 'Saving...' : 'Save Comment'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Insurance Dialog */}
      <Dialog open={isInsuranceDialogOpen} onOpenChange={setIsInsuranceDialogOpen}>
        <DialogContent data-testid="dialog-insurance">
          <DialogHeader>
            <DialogTitle>Edit Insurance</DialogTitle>
            <DialogDescription>
              Update insurance information for patient {insuranceOrder?.patientId}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="insurance-primary">Primary Insurance</Label>
              <Input
                id="insurance-primary"
                type="text"
                placeholder="Enter primary insurance"
                value={insurancePrimary}
                onChange={(e) => setInsurancePrimary(e.target.value)}
                data-testid="input-insurance-primary"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="insurance-secondary">Secondary Insurance (Optional)</Label>
              <Input
                id="insurance-secondary"
                type="text"
                placeholder="Enter secondary insurance"
                value={insuranceSecondary}
                onChange={(e) => setInsuranceSecondary(e.target.value)}
                data-testid="input-insurance-secondary"
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsInsuranceDialogOpen(false)}
              data-testid="button-cancel-insurance"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSaveInsurance}
              disabled={insuranceMutation.isPending}
              data-testid="button-save-insurance"
            >
              {insuranceMutation.isPending ? 'Saving...' : 'Save Insurance'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Order Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent data-testid="dialog-edit-order">
          <DialogHeader>
            <DialogTitle>Edit Order</DialogTitle>
            <DialogDescription>
              Update order status for patient {editOrder?.patientId} - {editOrder?.vaccineName}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-status">Order Status</Label>
              <Select value={editStatus} onValueChange={(value) => setEditStatus(value as Status)}>
                <SelectTrigger id="edit-status" data-testid="select-edit-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in_process">In Process</SelectItem>
                  <SelectItem value="prepared">Prepared</SelectItem>
                  <SelectItem value="dispensed">Dispensed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsEditDialogOpen(false)}
              data-testid="button-cancel-edit"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSaveEdit}
              disabled={editOrderMutation.isPending}
              data-testid="button-save-edit"
            >
              {editOrderMutation.isPending ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Order Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent data-testid="dialog-delete-order">
          <DialogHeader>
            <DialogTitle>Delete Order</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this order? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="space-y-2 text-sm">
              <p><strong>Patient ID:</strong> {deleteOrder?.patientId}</p>
              <p><strong>Patient:</strong> {deleteOrder?.lastName}, {deleteOrder?.firstName}</p>
              <p><strong>Medication:</strong> {deleteOrder?.vaccineName}</p>
              <p><strong>Order Date:</strong> {deleteOrder?.orderDate ? new Date(deleteOrder.orderDate).toLocaleDateString() : 'N/A'}</p>
              <p><strong>Status:</strong> {deleteOrder?.status}</p>
            </div>
            <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
              <p className="text-sm text-red-800 dark:text-red-300 font-semibold">
                ⚠️ Warning: This will permanently delete the order and all related records (scan logs, notifications).
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsDeleteDialogOpen(false)}
              data-testid="button-cancel-delete"
            >
              Cancel
            </Button>
            <Button 
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={deleteOrderMutation.isPending}
              data-testid="button-confirm-delete"
            >
              {deleteOrderMutation.isPending ? 'Deleting...' : 'Delete Order'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Role Guide */}
      <RoleGuide 
        open={isRoleGuideOpen} 
        onClose={() => setIsRoleGuideOpen(false)}
        onComplete={handleRoleGuideComplete} 
      />

      {/* Patient Photo Capture Modal */}
      {idCardOrder && (
        <PhotoCaptureModal
          isOpen={isPhotoCaptureOpen}
          onClose={() => {
            setIsPhotoCaptureOpen(false);
            setIdCardOrder(null);
          }}
          onCapture={handlePhotoCapture}
          patientName={`${idCardOrder.firstName} ${idCardOrder.lastName}`}
        />
      )}

      {/* Patient ID Card Modal */}
      {idCardOrder && (
        <PatientIDCardModal
          isOpen={isIdCardModalOpen}
          onClose={handleCloseIdCardModal}
          patientData={{
            patientId: idCardOrder.patientId,
            firstName: idCardOrder.firstName || '',
            lastName: idCardOrder.lastName || '',
            dob: idCardOrder.dob ? new Date(idCardOrder.dob) : null,
            photo: idCardOrder.patientPhoto || null
          }}
        />
      )}
    </div>
  );
}
