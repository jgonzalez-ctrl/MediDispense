import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { BookOpen, Users, Syringe, Heart, Pill, Shield, AlertCircle, CheckCircle, Clock, Package, Calendar, FileText, BarChart3, Eye, EyeOff, ArrowRight, Printer } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type RoleFilter = "all" | "color-guide" | "front-desk" | "nurse" | "care-manager" | "pharmacy" | "manager-admin";

export default function RoleManual() {
  const [selectedRole, setSelectedRole] = useState<RoleFilter>("all");
  const [isPrinting, setIsPrinting] = useState(false);

  const handlePrint = () => {
    window.print();
  };

  const shouldShowSection = (section: RoleFilter) => {
    if (selectedRole === "all") return true;
    return selectedRole === section;
  };

  useEffect(() => {
    const handleBeforePrint = () => {
      setIsPrinting(true);
    };
    
    const handleAfterPrint = () => {
      setIsPrinting(false);
    };

    window.addEventListener('beforeprint', handleBeforePrint);
    window.addEventListener('afterprint', handleAfterPrint);

    return () => {
      window.removeEventListener('beforeprint', handleBeforePrint);
      window.removeEventListener('afterprint', handleAfterPrint);
    };
  }, []);

  const ManualContent = () => (
    <>
      <div className="space-y-6 pr-4 print:p-0 print:m-0 print:w-full">
          
        {/* COLOR SYSTEM GUIDE */}
          <Card 
            className={`border-2 border-primary print:break-inside-avoid ${!shouldShowSection("color-guide") ? "hidden print:hidden" : ""}`} 
            data-testid="card-color-system">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <Package className="h-6 w-6" />
                Color System & Badge Reference Guide
              </CardTitle>
              <CardDescription>
                Understanding the visual indicators throughout PharmDispense
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              
              {/* Order Status Colors */}
              <div className="space-y-3">
                <h3 className="font-bold text-lg">Order Status Badges</h3>
                <p className="text-sm text-muted-foreground">
                  Every order in the system displays a status badge that indicates its current stage in the dispensing workflow.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div className="border rounded-lg p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">PENDING</span>
                      <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900/20 dark:text-amber-400">PENDING</Badge>
                    </div>
                    <Separator />
                    <p className="text-sm text-muted-foreground">
                      <strong>Color:</strong> Amber/Yellow<br/>
                      <strong>Meaning:</strong> Order has been imported from Snowflake and is awaiting pharmacy processing<br/>
                      <strong>Next Action:</strong> Pharmacy must verify NDC code
                    </p>
                  </div>

                  <div className="border rounded-lg p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">IN_PROCESS</span>
                      <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400">IN_PROCESS</Badge>
                    </div>
                    <Separator />
                    <p className="text-sm text-muted-foreground">
                      <strong>Color:</strong> Blue<br/>
                      <strong>Meaning:</strong> NDC has been verified and medication is being physically prepared<br/>
                      <strong>Next Action:</strong> Pharmacy completes preparation
                    </p>
                  </div>

                  <div className="border rounded-lg p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">PREPARED</span>
                      <Badge className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">Ready to Schedule</Badge>
                    </div>
                    <Separator />
                    <p className="text-sm text-muted-foreground">
                      <strong>Color:</strong> Green<br/>
                      <strong>Display:</strong> Shows as "Ready to Schedule"<br/>
                      <strong>Meaning:</strong> Medication is prepared and ready for patient pickup<br/>
                      <strong>Next Action:</strong> Front Desk schedules appointment OR Pharmacy dispenses directly
                    </p>
                  </div>

                  <div className="border rounded-lg p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">DISPENSED</span>
                      <Badge className="bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400">DISPENSED</Badge>
                    </div>
                    <Separator />
                    <p className="text-sm text-muted-foreground">
                      <strong>Color:</strong> Gray<br/>
                      <strong>Meaning:</strong> Medication has been delivered to patient - process complete<br/>
                      <strong>Next Action:</strong> None - archived for records
                    </p>
                  </div>
                </div>
              </div>

              <Separator className="my-6" />

              {/* Injection Alert Badges */}
              <div className="space-y-3">
                <h3 className="font-bold text-lg">Injection Alert Badges (Dashboard)</h3>
                <p className="text-sm text-muted-foreground">
                  These badges appear on the dashboard next to order statuses to alert staff about injection schedules.
                  They help prioritize patient follow-up and intervention.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div className="border rounded-lg p-4 space-y-2 bg-blue-50 dark:bg-blue-950/20">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">Injection Due Soon</span>
                      <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-300 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-700">
                        <Clock className="h-3 w-3 mr-1" />
                        Injection Due Soon
                      </Badge>
                    </div>
                    <Separator />
                    <p className="text-sm">
                      <strong>Color:</strong> Blue with clock icon<br/>
                      <strong>Trigger:</strong> Patient has injection scheduled within next 30 days<br/>
                      <strong>Who Sees This:</strong> All roles<br/>
                      <strong>Action Required:</strong> Monitor and prepare for upcoming injection appointment<br/>
                      <strong>Priority:</strong> Medium - proactive planning
                    </p>
                  </div>

                  <div className="border rounded-lg p-4 space-y-2 bg-red-50 dark:bg-red-950/20">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">Missed Injection</span>
                      <Badge variant="outline" className="bg-red-50 text-red-700 border-red-300 dark:bg-red-900/20 dark:text-red-400 dark:border-red-700">
                        <AlertCircle className="h-3 w-3 mr-1" />
                        Missed Injection
                      </Badge>
                    </div>
                    <Separator />
                    <p className="text-sm">
                      <strong>Color:</strong> Red with alert icon<br/>
                      <strong>Trigger:</strong> Patient did not show up for scheduled injection (no-show)<br/>
                      <strong>Who Sees This:</strong> All roles<br/>
                      <strong>Action Required:</strong> URGENT - Contact patient immediately to reschedule<br/>
                      <strong>Priority:</strong> HIGH - requires immediate intervention
                    </p>
                  </div>
                </div>
              </div>

              <Separator className="my-6" />

              {/* Special Indicators */}
              <div className="space-y-3">
                <h3 className="font-bold text-lg">Special Status Indicators</h3>
                <p className="text-sm text-muted-foreground">
                  Additional visual indicators that overlay on the status badge to provide extra context.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div className="border rounded-lg p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">Has Comments</span>
                      <Badge className="bg-red-500 text-white">
                        <FileText className="h-3 w-3 mr-1" />
                        WITH COMMENTS
                      </Badge>
                    </div>
                    <Separator />
                    <p className="text-sm text-muted-foreground">
                      <strong>Color:</strong> Red background<br/>
                      <strong>Meaning:</strong> Order has important comments that need review<br/>
                      <strong>Example:</strong> "Patient allergic to latex" or "Requires consultation"<br/>
                      <strong>Priority:</strong> Review comments before proceeding
                    </p>
                  </div>

                  <div className="border rounded-lg p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">Has Appointment</span>
                      <Badge className="bg-green-500 text-white">
                        <Calendar className="h-3 w-3 mr-1" />
                        SCHEDULED
                      </Badge>
                    </div>
                    <Separator />
                    <p className="text-sm text-muted-foreground">
                      <strong>Color:</strong> Green background<br/>
                      <strong>Meaning:</strong> Patient has a scheduled pickup appointment<br/>
                      <strong>Info Shown:</strong> Appointment date and time displayed<br/>
                      <strong>Next Step:</strong> Wait for patient arrival
                    </p>
                  </div>
                </div>
              </div>

              <Separator className="my-6" />

              {/* Injection Schedule Status Colors */}
              <div className="space-y-3">
                <h3 className="font-bold text-lg">Injection Schedule Status Colors</h3>
                <p className="text-sm text-muted-foreground">
                  On the Injection Schedules page, each schedule displays a status badge showing its current state.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div className="border rounded-lg p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">Scheduled</span>
                      <Badge variant="outline" className="border-blue-500 text-blue-700 dark:text-blue-400">Scheduled</Badge>
                    </div>
                    <Separator />
                    <p className="text-sm text-muted-foreground">
                      <strong>Color:</strong> Blue border<br/>
                      <strong>Meaning:</strong> Injection appointment is scheduled, patient has not arrived yet<br/>
                      <strong>Available Actions:</strong> Check-In (when patient arrives)
                    </p>
                  </div>

                  <div className="border rounded-lg p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">Checked In</span>
                      <Badge variant="outline" className="border-green-500 text-green-700 dark:text-green-400">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Checked In
                      </Badge>
                    </div>
                    <Separator />
                    <p className="text-sm text-muted-foreground">
                      <strong>Color:</strong> Green border with checkmark<br/>
                      <strong>Meaning:</strong> Patient has arrived and been checked in<br/>
                      <strong>Available Actions:</strong> Mark as Administered (after injection given)
                    </p>
                  </div>

                  <div className="border rounded-lg p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">Completed</span>
                      <Badge className="bg-gray-600 text-white">Completed</Badge>
                    </div>
                    <Separator />
                    <p className="text-sm text-muted-foreground">
                      <strong>Color:</strong> Dark gray background<br/>
                      <strong>Meaning:</strong> Injection has been administered successfully<br/>
                      <strong>Next Schedule:</strong> System automatically creates next injection (Day 30 or Day 60)
                    </p>
                  </div>

                  <div className="border rounded-lg p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">Missed</span>
                      <Badge variant="destructive">
                        <AlertCircle className="h-3 w-3 mr-1" />
                        Missed
                      </Badge>
                    </div>
                    <Separator />
                    <p className="text-sm text-muted-foreground">
                      <strong>Color:</strong> Red background with alert icon<br/>
                      <strong>Meaning:</strong> Patient did not show up for scheduled injection<br/>
                      <strong>Required Action:</strong> Contact patient to reschedule - appears in "Missed Injections" section
                    </p>
                  </div>
                </div>
              </div>

            </CardContent>
          </Card>

          {/* ROLE 1: FRONT DESK */}
          <Card 
            className={`print:break-inside-avoid ${!shouldShowSection("front-desk") ? "hidden print:hidden" : ""}`} 
            data-testid="card-front-desk-manual">
            <CardHeader className="bg-muted/50">
              <CardTitle className="flex items-center gap-2 text-xl">
                <Users className="h-6 w-6" />
                1. Front Desk (Recepción)
              </CardTitle>
              <CardDescription>
                Patient-facing role responsible for appointment coordination and initial communication
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 mt-4">
              
              <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <Eye className="h-4 w-4" />
                  Role Overview
                </h3>
                <p className="text-sm">
                  Front Desk staff serve as the first point of contact for patients. They coordinate medication pickup appointments
                  and manage initial communication about prepared orders. This role has limited access to focus on patient scheduling
                  and communication tasks.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  What Front Desk CAN Do
                </h3>
                <div className="space-y-3">
                  <div className="border-l-4 border-green-500 pl-4 py-2">
                    <p className="font-medium">View "Prepared" Orders Only</p>
                    <p className="text-sm text-muted-foreground">
                      Can only see orders with <Badge className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400 text-xs">Ready to Schedule</Badge> status.
                      This prevents exposure to sensitive pharmacy workflows and focuses on patient-ready medications.
                    </p>
                  </div>
                  
                  <div className="border-l-4 border-green-500 pl-4 py-2">
                    <p className="font-medium">Schedule Appointments</p>
                    <p className="text-sm text-muted-foreground">
                      Can assign pickup appointments with specific dates and times. Orders with appointments show
                      <Badge className="bg-green-500 text-white ml-1 text-xs">SCHEDULED</Badge> badge.
                    </p>
                  </div>
                  
                  <div className="border-l-4 border-green-500 pl-4 py-2">
                    <p className="font-medium">Add Comments</p>
                    <p className="text-sm text-muted-foreground">
                      Can document patient interactions like "Patient confirmed arrival time" or "Patient has mobility issues - needs curbside".
                      Orders with comments show <Badge className="bg-red-500 text-white ml-1 text-xs">WITH COMMENTS</Badge> badge.
                    </p>
                  </div>
                  
                  <div className="border-l-4 border-green-500 pl-4 py-2">
                    <p className="font-medium">View Dashboard & Alerts</p>
                    <p className="text-sm text-muted-foreground">
                      Access to main dashboard showing:
                      <ul className="list-disc list-inside mt-1 ml-2">
                        <li><Badge variant="outline" className="bg-blue-50 text-blue-700 text-xs mx-1">Injection Due Soon</Badge> alerts</li>
                        <li><Badge variant="outline" className="bg-red-50 text-red-700 text-xs mx-1">Missed Injection</Badge> alerts</li>
                        <li>Order statistics and counts</li>
                      </ul>
                    </p>
                  </div>
                </div>
              </div>

              <Separator />

              <div>
                <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                  <EyeOff className="h-5 w-5 text-red-600" />
                  What Front Desk CANNOT Do
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded p-3">
                    <p className="text-sm font-medium">❌ Edit Insurance</p>
                    <p className="text-xs text-muted-foreground">Only Care Manager can update insurance info</p>
                  </div>
                  <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded p-3">
                    <p className="text-sm font-medium">❌ Set Dispense Dates</p>
                    <p className="text-xs text-muted-foreground">Only Nurses and Pharmacy can schedule dispensing</p>
                  </div>
                  <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded p-3">
                    <p className="text-sm font-medium">❌ Scan/Add NDC</p>
                    <p className="text-xs text-muted-foreground">Only Pharmacy can verify medication codes</p>
                  </div>
                  <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded p-3">
                    <p className="text-sm font-medium">❌ Dispense Medications</p>
                    <p className="text-xs text-muted-foreground">Only Pharmacy can complete dispensation</p>
                  </div>
                </div>
              </div>

              <Separator />

              <div>
                <h3 className="font-semibold text-lg mb-3">Detailed Workflow: Scheduling an Appointment</h3>
                <div className="space-y-4">
                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">1</div>
                    <div className="flex-1">
                      <p className="font-medium">Login and Access Dashboard</p>
                      <p className="text-sm text-muted-foreground">Use credentials to access the system. Dashboard automatically filters to show only <Badge className="bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400 text-xs">Ready to Schedule</Badge> orders.</p>
                    </div>
                  </div>

                  <ArrowRight className="h-4 w-4 text-muted-foreground ml-4" />

                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">2</div>
                    <div className="flex-1">
                      <p className="font-medium">Locate Patient Order</p>
                      <p className="text-sm text-muted-foreground">
                        Use search or scroll to find patient. Pay attention to alert badges:
                        <ul className="list-disc list-inside mt-1">
                          <li><Badge variant="outline" className="bg-blue-50 text-blue-700 text-xs">Injection Due Soon</Badge> = Priority patient</li>
                          <li><Badge variant="outline" className="bg-red-50 text-red-700 text-xs">Missed Injection</Badge> = URGENT contact needed</li>
                        </ul>
                      </p>
                    </div>
                  </div>

                  <ArrowRight className="h-4 w-4 text-muted-foreground ml-4" />

                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">3</div>
                    <div className="flex-1">
                      <p className="font-medium">Contact Patient</p>
                      <p className="text-sm text-muted-foreground">Call patient to coordinate pickup. Explain medication is ready and needs to be collected.</p>
                    </div>
                  </div>

                  <ArrowRight className="h-4 w-4 text-muted-foreground ml-4" />

                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">4</div>
                    <div className="flex-1">
                      <p className="font-medium">Open Appointment Dialog</p>
                      <p className="text-sm text-muted-foreground">Click the menu button (⋮) next to the order → Select "Set Appointment"</p>
                    </div>
                  </div>

                  <ArrowRight className="h-4 w-4 text-muted-foreground ml-4" />

                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">5</div>
                    <div className="flex-1">
                      <p className="font-medium">Enter Appointment Details</p>
                      <p className="text-sm text-muted-foreground">
                        Select date and time patient confirmed. System validates future dates only.
                        <br/><strong>Tip:</strong> Consider pharmacy operating hours when scheduling.
                      </p>
                    </div>
                  </div>

                  <ArrowRight className="h-4 w-4 text-muted-foreground ml-4" />

                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">6</div>
                    <div className="flex-1">
                      <p className="font-medium">Save & Verify</p>
                      <p className="text-sm text-muted-foreground">
                        Click Save. Order now shows <Badge className="bg-green-500 text-white text-xs">SCHEDULED</Badge> badge with appointment date/time visible.
                      </p>
                    </div>
                  </div>

                  <ArrowRight className="h-4 w-4 text-muted-foreground ml-4" />

                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">7</div>
                    <div className="flex-1">
                      <p className="font-medium">Add Confirmation Comment (Optional)</p>
                      <p className="text-sm text-muted-foreground">
                        Click menu (⋮) → "Add Comment" → Enter note like "Patient confirmed, will arrive at 2pm"
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
                <h4 className="font-semibold mb-2 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" />
                  Important Notes for Front Desk
                </h4>
                <ul className="text-sm space-y-1 list-disc list-inside">
                  <li>Always check alert badges before calling patients</li>
                  <li>Red "Missed Injection" badges require immediate action</li>
                  <li>If patient cannot make scheduled time, update appointment - do not add new one</li>
                  <li>Use comments to communicate special needs to pharmacy (wheelchair access, language barriers, etc.)</li>
                </ul>
              </div>

            </CardContent>
          </Card>

          {/* ROLE 2: NURSE */}
          <Card 
            className={`print:break-inside-avoid ${!shouldShowSection("nurse") ? "hidden print:hidden" : ""}`} 
            data-testid="card-nurse-manual">
            <CardHeader className="bg-muted/50">
              <CardTitle className="flex items-center gap-2 text-xl">
                <Syringe className="h-6 w-6" />
                2. Nurse (Enfermera/o)
              </CardTitle>
              <CardDescription>
                Clinical role responsible for administering injections and managing injection schedules
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 mt-4">
              
              <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <Eye className="h-4 w-4" />
                  Role Overview
                </h3>
                <p className="text-sm">
                  Nurses are the clinical staff who physically administer long-acting injectable medications (Apretude, Cabenuva).
                  They manage the complete injection workflow from patient check-in through administration and follow-up scheduling.
                  This role has specialized access to injection management while viewing prepared and dispensed medication orders.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-lg mb-3">Injection Protocol Reference</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="border-2 border-blue-500 rounded-lg p-4 bg-blue-50 dark:bg-blue-950/20">
                    <div className="text-center mb-2">
                      <Badge className="bg-blue-600 text-white">Day 0</Badge>
                    </div>
                    <h4 className="font-semibold text-center mb-2">First Injection</h4>
                    <p className="text-sm text-center">
                      Initial dose - Treatment start date
                    </p>
                  </div>
                  
                  <div className="border-2 border-green-500 rounded-lg p-4 bg-green-50 dark:bg-green-950/20">
                    <div className="text-center mb-2">
                      <Badge className="bg-green-600 text-white">Day 30</Badge>
                    </div>
                    <h4 className="font-semibold text-center mb-2">Second Injection</h4>
                    <p className="text-sm text-center">
                      30 days after first injection
                    </p>
                  </div>
                  
                  <div className="border-2 border-purple-500 rounded-lg p-4 bg-purple-50 dark:bg-purple-950/20">
                    <div className="text-center mb-2">
                      <Badge className="bg-purple-600 text-white">Every 60 Days</Badge>
                    </div>
                    <h4 className="font-semibold text-center mb-2">Maintenance</h4>
                    <p className="text-sm text-center">
                      All subsequent injections
                    </p>
                  </div>
                </div>
              </div>

              <Separator />

              <div>
                <h3 className="font-semibold text-lg mb-3">Nurse Capabilities Detailed</h3>
                <div className="space-y-3">
                  <div className="border-l-4 border-green-500 pl-4 py-2">
                    <p className="font-medium">✅ View Prepared & Dispensed Orders</p>
                    <p className="text-sm text-muted-foreground">
                      Access to <Badge className="bg-green-100 text-green-800 text-xs mx-1">Ready to Schedule</Badge> and 
                      <Badge className="bg-gray-100 text-gray-800 text-xs mx-1">DISPENSED</Badge> orders to track patient medication history.
                    </p>
                  </div>
                  
                  <div className="border-l-4 border-green-500 pl-4 py-2">
                    <p className="font-medium">✅ Patient Check-In</p>
                    <p className="text-sm text-muted-foreground">
                      Mark patient arrival for scheduled injections. Changes status from 
                      <Badge variant="outline" className="border-blue-500 text-blue-700 text-xs mx-1">Scheduled</Badge> to
                      <Badge variant="outline" className="border-green-500 text-green-700 text-xs mx-1">Checked In</Badge>.
                    </p>
                  </div>
                  
                  <div className="border-l-4 border-green-500 pl-4 py-2">
                    <p className="font-medium">✅ Administer Injections</p>
                    <p className="text-sm text-muted-foreground">
                      Mark injections as administered after giving medication. System automatically schedules next injection
                      based on protocol (Day 30 or Day 60). Status changes to 
                      <Badge className="bg-gray-600 text-white text-xs mx-1">Completed</Badge>.
                    </p>
                  </div>
                  
                  <div className="border-l-4 border-green-500 pl-4 py-2">
                    <p className="font-medium">✅ Set Dispensing Dates</p>
                    <p className="text-sm text-muted-foreground">
                      Can schedule when medications will be physically dispensed from pharmacy inventory.
                    </p>
                  </div>
                  
                  <div className="border-l-4 border-green-500 pl-4 py-2">
                    <p className="font-medium">✅ Add Clinical Comments</p>
                    <p className="text-sm text-muted-foreground">
                      Document clinical notes like "Patient tolerated injection well" or "Reported injection site tenderness".
                    </p>
                  </div>
                </div>
              </div>

              <Separator />

              <div>
                <h3 className="font-semibold text-lg mb-3">Workflow: Complete Injection Process</h3>
                <div className="space-y-4">
                  
                  <div className="bg-gradient-to-r from-blue-50 to-transparent dark:from-blue-950/20 border-l-4 border-blue-500 p-4">
                    <h4 className="font-semibold mb-2">PHASE 1: Pre-Arrival</h4>
                    <ol className="list-decimal list-inside space-y-2 text-sm">
                      <li>Review "Upcoming Injections" section on Injection Schedules page</li>
                      <li>Check schedule for today's appointments - identify patients expected</li>
                      <li>Prepare injection room and supplies</li>
                      <li>Review patient chart for any special considerations</li>
                    </ol>
                  </div>

                  <ArrowRight className="h-4 w-4 text-muted-foreground ml-4" />

                  <div className="bg-gradient-to-r from-green-50 to-transparent dark:from-green-950/20 border-l-4 border-green-500 p-4">
                    <h4 className="font-semibold mb-2">PHASE 2: Patient Arrival & Check-In</h4>
                    <div className="space-y-3 text-sm">
                      <div className="flex gap-2">
                        <span className="font-bold text-primary">1.</span>
                        <div>
                          <p className="font-medium">Patient Arrives</p>
                          <p className="text-muted-foreground">Front desk or patient notifies you of arrival</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <span className="font-bold text-primary">2.</span>
                        <div>
                          <p className="font-medium">Verify Patient Identity</p>
                          <p className="text-muted-foreground">Confirm name, DOB, and medication</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <span className="font-bold text-primary">3.</span>
                        <div>
                          <p className="font-medium">Navigate to Injection Schedules</p>
                          <p className="text-muted-foreground">Go to Injection Schedules page → "Upcoming Injections" section</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <span className="font-bold text-primary">4.</span>
                        <div>
                          <p className="font-medium">Locate Patient Schedule</p>
                          <p className="text-muted-foreground">
                            Find patient in list. Status shows <Badge variant="outline" className="border-blue-500 text-blue-700 text-xs">Scheduled</Badge>
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <span className="font-bold text-primary">5.</span>
                        <div>
                          <p className="font-medium">Click "Check In" Button</p>
                          <p className="text-muted-foreground">
                            System records check-in time automatically. Status changes to 
                            <Badge variant="outline" className="border-green-500 text-green-700 text-xs ml-1">Checked In</Badge>
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <span className="font-bold text-primary">6.</span>
                        <div>
                          <p className="font-medium">Verify Medication</p>
                          <p className="text-muted-foreground">Confirm medication name and dose displayed matches patient chart</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <ArrowRight className="h-4 w-4 text-muted-foreground ml-4" />

                  <div className="bg-gradient-to-r from-purple-50 to-transparent dark:from-purple-950/20 border-l-4 border-purple-500 p-4">
                    <h4 className="font-semibold mb-2">PHASE 3: Administration</h4>
                    <div className="space-y-3 text-sm">
                      <div className="flex gap-2">
                        <span className="font-bold text-primary">1.</span>
                        <div>
                          <p className="font-medium">Patient Assessment</p>
                          <p className="text-muted-foreground">Check vitals, review allergies, assess injection site</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <span className="font-bold text-primary">2.</span>
                        <div>
                          <p className="font-medium">Prepare Medication</p>
                          <p className="text-muted-foreground">Follow aseptic technique, prepare injection per protocol</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <span className="font-bold text-primary">3.</span>
                        <div>
                          <p className="font-medium">Administer Injection</p>
                          <p className="text-muted-foreground">Give injection per clinical guidelines (gluteal IM injection for Apretude/Cabenuva)</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <span className="font-bold text-primary">4.</span>
                        <div>
                          <p className="font-medium">Post-Injection Monitoring</p>
                          <p className="text-muted-foreground">Observe patient for 15-30 minutes for adverse reactions</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <ArrowRight className="h-4 w-4 text-muted-foreground ml-4" />

                  <div className="bg-gradient-to-r from-orange-50 to-transparent dark:from-orange-950/20 border-l-4 border-orange-500 p-4">
                    <h4 className="font-semibold mb-2">PHASE 4: Documentation & Next Appointment</h4>
                    <div className="space-y-3 text-sm">
                      <div className="flex gap-2">
                        <span className="font-bold text-primary">1.</span>
                        <div>
                          <p className="font-medium">Click "Mark as Administered"</p>
                          <p className="text-muted-foreground">
                            Button is only available after check-in. Opens completion dialog.
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <span className="font-bold text-primary">2.</span>
                        <div>
                          <p className="font-medium">Add Clinical Notes (Optional)</p>
                          <p className="text-muted-foreground">
                            Document any observations: "Injection well tolerated, no immediate reactions" or 
                            "Patient reported mild dizziness, resolved after 10 min"
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <span className="font-bold text-primary">3.</span>
                        <div>
                          <p className="font-medium">Confirm Completion</p>
                          <p className="text-muted-foreground">
                            Click confirm. System AUTOMATICALLY:
                            <ul className="list-disc list-inside mt-1 ml-2">
                              <li>Marks current injection as <Badge className="bg-gray-600 text-white text-xs">Completed</Badge></li>
                              <li>Calculates next injection date (Day 30 or Day 60 based on injection number)</li>
                              <li>Creates new schedule entry with <Badge variant="outline" className="border-blue-500 text-blue-700 text-xs">Scheduled</Badge> status</li>
                              <li>Generates notification reminders (7-day advance, same-day)</li>
                            </ul>
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <span className="font-bold text-primary">4.</span>
                        <div>
                          <p className="font-medium">Inform Patient of Next Appointment</p>
                          <p className="text-muted-foreground">
                            Tell patient when their next injection is due. System shows the date in "Upcoming Injections".
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <span className="font-bold text-primary">5.</span>
                        <div>
                          <p className="font-medium">Patient Discharge</p>
                          <p className="text-muted-foreground">Provide aftercare instructions and dismiss patient</p>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>
              </div>

              <Separator />

              <div>
                <h3 className="font-semibold text-lg mb-3">Handling Missed Injections (No-Shows)</h3>
                <div className="bg-red-50 dark:bg-red-950/20 border-2 border-red-500 rounded-lg p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-red-600" />
                    <h4 className="font-semibold">CRITICAL: Missed Injection Protocol</h4>
                  </div>
                  
                  <p className="text-sm">
                    When a patient misses a scheduled injection, it appears in the "Missed Injections" section with
                    <Badge variant="destructive" className="mx-1 text-xs">Missed</Badge> status and triggers a 
                    <Badge variant="outline" className="bg-red-50 text-red-700 border-red-300 text-xs mx-1">Missed Injection</Badge> alert on the dashboard.
                  </p>
                  
                  <div className="space-y-2 text-sm">
                    <p className="font-semibold">Recovery Workflow:</p>
                    <ol className="list-decimal list-inside space-y-1 ml-2">
                      <li><strong>Identify:</strong> Check "Missed Injections" section daily</li>
                      <li><strong>Contact:</strong> Call patient immediately to reschedule (Care Manager can assist)</li>
                      <li><strong>Assess Gap:</strong> Determine how many days past due date</li>
                      <li><strong>Consult if Needed:</strong> If {'>'} 14 days late, consult provider about restart protocol</li>
                      <li><strong>Reschedule:</strong> When patient arrives, follow normal check-in → administer workflow</li>
                      <li><strong>Complete:</strong> Mark as administered - system calculates next date from ACTUAL administration date</li>
                    </ol>
                  </div>
                  
                  <div className="bg-white dark:bg-gray-900 rounded p-3 border border-red-300">
                    <p className="text-xs font-semibold text-red-600">IMPORTANT:</p>
                    <p className="text-xs">The system DOES NOT automatically reschedule missed injections. You must manually check in and 
                    administer when patient arrives. The next injection will be calculated from the actual administration date, 
                    NOT the originally scheduled date.</p>
                  </div>
                </div>
              </div>

            </CardContent>
          </Card>

          {/* ROLE 3: CARE MANAGER */}
          <Card 
            className={`print:break-inside-avoid ${!shouldShowSection("care-manager") ? "hidden print:hidden" : ""}`} 
            data-testid="card-care-manager-manual">
            <CardHeader className="bg-muted/50">
              <CardTitle className="flex items-center gap-2 text-xl">
                <Heart className="h-6 w-6" />
                3. Care Manager (Gerente de Cuidado)
              </CardTitle>
              <CardDescription>
                Specialized role for managing uninsured patients and insurance coordination
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 mt-4">
              
              <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <Eye className="h-4 w-4" />
                  Role Overview
                </h3>
                <p className="text-sm">
                  Care Managers specialize in providing care coordination for vulnerable populations, particularly uninsured patients
                  or those enrolled in the BLISS CARES program. They have unique filtered access to focus on this patient population
                  and specialized permissions to update insurance information. This role bridges clinical care and social services.
                </p>
              </div>

              <div>
                <h3 className="font-semibold text-lg mb-3">Understanding Insurance Filtering</h3>
                <div className="space-y-3">
                  <div className="border-2 border-purple-500 rounded-lg p-4 bg-purple-50 dark:bg-purple-950/20">
                    <h4 className="font-semibold mb-2">Care Manager View is AUTOMATICALLY FILTERED</h4>
                    <p className="text-sm mb-3">
                      Unlike other roles, Care Managers see ONLY patients who match these criteria:
                    </p>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-purple-600 mt-0.5" />
                        <div>
                          <p className="font-medium">Primary Insurance = "BLISS CARES PROGRAM"</p>
                          <p className="text-muted-foreground">Patient is enrolled in assistance program</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-purple-600 mt-0.5" />
                        <div>
                          <p className="font-medium">No Insurance Listed</p>
                          <p className="text-muted-foreground">Patient has null/empty insurance fields</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="border rounded-lg p-4">
                    <h4 className="font-semibold mb-2">Special Insurance Display Rules</h4>
                    <div className="space-y-2 text-sm">
                      <p><strong>"BLISS CARES PROGRAM"</strong> → Displayed as-is (indicates uninsured for filtering purposes)</p>
                      <p><strong>"SLIDING FEE SCHEDULE"</strong> → Hidden in UI, shows secondary insurance instead if available</p>
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              <div>
                <h3 className="font-semibold text-lg mb-3">Care Manager Capabilities</h3>
                <div className="space-y-3">
                  <div className="border-l-4 border-green-500 pl-4 py-2">
                    <p className="font-medium">✅ View Uninsured Patients (Filtered Automatically)</p>
                    <p className="text-sm text-muted-foreground">
                      Dashboard and orders automatically show only relevant patient population
                    </p>
                  </div>
                  
                  <div className="border-l-4 border-green-500 pl-4 py-2">
                    <p className="font-medium">✅ Edit Insurance Information</p>
                    <p className="text-sm text-muted-foreground">
                      Can update primary and secondary insurance when patient obtains coverage.
                      <strong className="block mt-1">This is the ONLY role (besides Manager/Admin) that can edit insurance.</strong>
                    </p>
                  </div>
                  
                  <div className="border-l-4 border-green-500 pl-4 py-2">
                    <p className="font-medium">✅ Assign Appointments & Add Comments</p>
                    <p className="text-sm text-muted-foreground">
                      Coordinate pickup appointments and document case management activities
                    </p>
                  </div>
                  
                  <div className="border-l-4 border-green-500 pl-4 py-2">
                    <p className="font-medium">✅ Check-In Patients & Administer Injections</p>
                    <p className="text-sm text-muted-foreground">
                      Same injection management capabilities as Nurses for their patient population
                    </p>
                  </div>
                </div>
              </div>

              <Separator />

              <div>
                <h3 className="font-semibold text-lg mb-3">Workflow: Update Patient Insurance</h3>
                <div className="space-y-4">
                  
                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">1</div>
                    <div className="flex-1">
                      <p className="font-medium">Patient Reports New Insurance</p>
                      <p className="text-sm text-muted-foreground">
                        Patient contacts you or arrives with new insurance card/documentation
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">2</div>
                    <div className="flex-1">
                      <p className="font-medium">Verify Insurance Information</p>
                      <p className="text-sm text-muted-foreground">
                        Obtain insurance card, verify:
                        <ul className="list-disc list-inside mt-1">
                          <li>Insurance company name</li>
                          <li>Policy/Member ID</li>
                          <li>Effective date</li>
                          <li>Whether this is primary or secondary coverage</li>
                        </ul>
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">3</div>
                    <div className="flex-1">
                      <p className="font-medium">Locate Patient Order in System</p>
                      <p className="text-sm text-muted-foreground">
                        Go to Dashboard → Find patient's order (remember, you only see uninsured patients)
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">4</div>
                    <div className="flex-1">
                      <p className="font-medium">Open Insurance Edit Dialog</p>
                      <p className="text-sm text-muted-foreground">
                        Click menu button (⋮) next to order → Select "Edit Insurance"
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">5</div>
                    <div className="flex-1">
                      <p className="font-medium">Update Insurance Fields</p>
                      <div className="text-sm text-muted-foreground space-y-2 mt-1">
                        <p><strong>Primary Insurance:</strong> Enter main insurance provider name</p>
                        <p><strong>Secondary Insurance:</strong> Enter secondary if applicable, leave blank if none</p>
                        <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-300 rounded p-2 mt-2">
                          <p className="text-xs font-semibold">IMPORTANT:</p>
                          <p className="text-xs">Once you add real insurance, patient will NO LONGER appear in your filtered view. 
                          They will move to general population visible to other roles.</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">6</div>
                    <div className="flex-1">
                      <p className="font-medium">Save & Document</p>
                      <p className="text-sm text-muted-foreground">
                        Save changes, then add comment documenting: "Insurance updated - patient obtained [Insurance Name] coverage effective [Date]"
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">7</div>
                    <div className="flex-1">
                      <p className="font-medium">Coordinate with Pharmacy</p>
                      <p className="text-sm text-muted-foreground">
                        Notify pharmacy team about insurance change - may affect billing/processing
                      </p>
                    </div>
                  </div>

                </div>
              </div>

              <Separator />

              <div>
                <h3 className="font-semibold text-lg mb-3">Best Practices for Care Managers</h3>
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                    <p className="text-sm"><strong>Daily Review:</strong> Check <Badge variant="outline" className="bg-red-50 text-red-700 text-xs">Missed Injection</Badge> badges every day - these patients need immediate outreach</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                    <p className="text-sm"><strong>Proactive Contact:</strong> For patients with <Badge variant="outline" className="bg-blue-50 text-blue-700 text-xs">Injection Due Soon</Badge>, call 7 days in advance to confirm they can make appointment</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                    <p className="text-sm"><strong>Document Everything:</strong> Use comments to track all patient interactions - phone calls, barriers identified, referrals made</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                    <p className="text-sm"><strong>Insurance Updates:</strong> Update insurance as soon as obtained - delays can cause billing issues</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                    <p className="text-sm"><strong>Barrier Assessment:</strong> Document transportation, language, scheduling barriers in comments to help future coordination</p>
                  </div>
                </div>
              </div>

            </CardContent>
          </Card>

          {/* ROLE 4: PHARMACY - Summary */}
          <Card 
            className={`print:break-inside-avoid ${!shouldShowSection("pharmacy") ? "hidden print:hidden" : ""}`} 
            data-testid="card-pharmacy-manual">
            <CardHeader className="bg-muted/50">
              <CardTitle className="flex items-center gap-2 text-xl">
                <Pill className="h-6 w-6" />
                4. Pharmacy (Farmacia)
              </CardTitle>
              <CardDescription>
                Core operational role - medication verification, preparation, inventory, and dispensing
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 mt-4">
              <p className="text-sm">
                Pharmacy staff are the operational backbone of PharmDispense. They have the most comprehensive operational access
                to manage the complete medication workflow from order import through final dispensation.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border rounded-lg p-3 space-y-2">
                  <h4 className="font-semibold flex items-center gap-2">
                    <Package className="h-4 w-4" />
                    Snowflake Sync
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Import orders from external system. Uses UPSERT - safe to run multiple times without duplicates.
                    New orders appear as <Badge className="bg-amber-100 text-amber-800 text-xs">PENDING</Badge>.
                  </p>
                </div>

                <div className="border rounded-lg p-3 space-y-2">
                  <h4 className="font-semibold flex items-center gap-2">
                    <Syringe className="h-4 w-4" />
                    NDC Verification
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Scan or manually enter NDC codes. System validates against expected code.
                    Changes status to <Badge className="bg-blue-100 text-blue-800 text-xs">IN_PROCESS</Badge>.
                  </p>
                </div>

                <div className="border rounded-lg p-3 space-y-2">
                  <h4 className="font-semibold flex items-center gap-2">
                    <Package className="h-4 w-4" />
                    Inventory Management
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    View stock levels, replenish inventory, track movements. Low stock shows in red alerts.
                    All movements logged with user, timestamp, and reason.
                  </p>
                </div>

                <div className="border rounded-lg p-3 space-y-2">
                  <h4 className="font-semibold flex items-center gap-2">
                    <CheckCircle className="h-4 w-4" />
                    Dispensing
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Final step: deliver medication to patient. Verify patient ID.
                    Changes to <Badge className="bg-gray-100 text-gray-800 text-xs">DISPENSED</Badge> - process complete.
                  </p>
                </div>
              </div>

              <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-300 rounded-lg p-4">
                <h4 className="font-semibold mb-2">Order Processing Sequence</h4>
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge className="bg-amber-100 text-amber-800">PENDING</Badge>
                  <ArrowRight className="h-4 w-4" />
                  <Badge className="bg-blue-100 text-blue-800">IN_PROCESS</Badge>
                  <ArrowRight className="h-4 w-4" />
                  <Badge className="bg-green-100 text-green-800">PREPARED</Badge>
                  <ArrowRight className="h-4 w-4" />
                  <Badge className="bg-gray-100 text-gray-800">DISPENSED</Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Each color represents a stage. Pharmacy can view and act on all stages.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* ROLE 5: MANAGER/ADMIN - Summary */}
          <Card 
            className={`print:break-inside-avoid ${!shouldShowSection("manager-admin") ? "hidden print:hidden" : ""}`} 
            data-testid="card-manager-admin-manual">
            <CardHeader className="bg-muted/50">
              <CardTitle className="flex items-center gap-2 text-xl">
                <Shield className="h-6 w-6" />
                5. Manager/Admin (Gerente/Administrador)
              </CardTitle>
              <CardDescription>
                Supervisory role with full system access - user management, auditing, and oversight
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 mt-4">
              <p className="text-sm">
                Managers and Admins have unrestricted access to all system functions. They oversee operations, manage staff accounts,
                review audit trails, and handle escalated issues.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border rounded-lg p-3 space-y-2 bg-purple-50 dark:bg-purple-950/20">
                  <h4 className="font-semibold flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    User Management
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Create, edit, delete users. Assign roles:
                    <span className="block mt-1 space-x-1">
                      <Badge variant="outline" className="text-xs">Front Desk</Badge>
                      <Badge variant="outline" className="text-xs">Nurse</Badge>
                      <Badge variant="outline" className="text-xs">Care Manager</Badge>
                      <Badge variant="outline" className="text-xs">Pharmacy</Badge>
                      <Badge variant="outline" className="text-xs">Manager</Badge>
                      <Badge variant="outline" className="text-xs">Admin</Badge>
                    </span>
                  </p>
                </div>

                <div className="border rounded-lg p-3 space-y-2 bg-purple-50 dark:bg-purple-950/20">
                  <h4 className="font-semibold flex items-center gap-2">
                    <Shield className="h-4 w-4" />
                    Audit Logs
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    Complete record of all system actions: dispensations, NDC scans, status changes, user actions.
                    Filter by user, date, action type, patient, medication.
                  </p>
                </div>

                <div className="border rounded-lg p-3 space-y-2 bg-purple-50 dark:bg-purple-950/20">
                  <h4 className="font-semibold flex items-center gap-2">
                    <Eye className="h-4 w-4" />
                    Unfiltered Access
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    View ALL orders regardless of status or insurance. No filters applied - complete visibility.
                  </p>
                </div>

                <div className="border rounded-lg p-3 space-y-2 bg-purple-50 dark:bg-purple-950/20">
                  <h4 className="font-semibold flex items-center gap-2">
                    <BarChart3 className="h-4 w-4" />
                    Complete Analytics
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    All reports, statistics, trends. Export data, analyze patterns, plan resources.
                  </p>
                </div>
              </div>

              <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-300 rounded-lg p-4">
                <h4 className="font-semibold mb-2">Key Responsibilities</h4>
                <ul className="text-sm space-y-1 list-disc list-inside">
                  <li><strong>Daily:</strong> Monitor dashboard, check injection schedules compliance, review critical alerts</li>
                  <li><strong>Weekly:</strong> Generate reports, review audit logs for irregularities, assess inventory levels</li>
                  <li><strong>Monthly:</strong> User access review, process optimization, strategic planning</li>
                  <li><strong>As Needed:</strong> Resolve escalated issues, correct data errors, investigate discrepancies</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Final Summary Card */}
          <Card className="border-2 border-primary">
            <CardHeader>
              <CardTitle>Quick Reference: Visual Indicators Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">Order Status Colors (In Order)</h4>
                <div className="flex gap-2 flex-wrap">
                  <Badge className="bg-amber-100 text-amber-800">PENDING</Badge>
                  <span>→</span>
                  <Badge className="bg-blue-100 text-blue-800">IN_PROCESS</Badge>
                  <span>→</span>
                  <Badge className="bg-green-100 text-green-800">PREPARED</Badge>
                  <span>→</span>
                  <Badge className="bg-gray-100 text-gray-800">DISPENSED</Badge>
                </div>
              </div>

              <Separator />

              <div>
                <h4 className="font-semibold mb-2">Injection Alerts (Dashboard)</h4>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-300">Injection Due Soon</Badge>
                    <span className="text-sm text-muted-foreground">= Within 30 days</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="bg-red-50 text-red-700 border-red-300">Missed Injection</Badge>
                    <span className="text-sm text-muted-foreground">= Patient no-show - URGENT</span>
                  </div>
                </div>
              </div>

              <Separator />

              <div>
                <h4 className="font-semibold mb-2">Special Overlays</h4>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Badge className="bg-red-500 text-white">WITH COMMENTS</Badge>
                    <span className="text-sm text-muted-foreground">= Review comments before proceeding</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className="bg-green-500 text-white">SCHEDULED</Badge>
                    <span className="text-sm text-muted-foreground">= Appointment set</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

        <div className="text-center py-6 space-y-2">
          <Separator className="mb-4" />
          <p className="text-sm font-semibold">PharmDispense System v1.0</p>
          <p className="text-xs text-muted-foreground">Last Updated: October 2025</p>
          <p className="text-xs text-muted-foreground">For technical support or questions, contact your system administrator</p>
        </div>
      </div>
    </>
  );

  return (
    <div className="h-full flex flex-col p-6 gap-6">
      <div className="flex items-center justify-between gap-3 print:flex-col print:items-start">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 bg-primary rounded-md print:hidden">
            <BookOpen className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">PharmDispense - Complete Role Manuals</h1>
            <p className="text-sm text-muted-foreground print:hidden">Comprehensive user guides with visual references for each system role</p>
          </div>
        </div>

        {/* Filter and Print Controls */}
        <div className="flex items-center gap-3 print:hidden">
          <Select value={selectedRole} onValueChange={(value) => setSelectedRole(value as RoleFilter)}>
            <SelectTrigger className="w-[200px]" data-testid="select-role-filter">
              <SelectValue placeholder="Select role to print" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Manuals</SelectItem>
              <SelectItem value="color-guide">Color System Guide</SelectItem>
              <SelectItem value="front-desk">Front Desk</SelectItem>
              <SelectItem value="nurse">Nurse</SelectItem>
              <SelectItem value="care-manager">Care Manager</SelectItem>
              <SelectItem value="pharmacy">Pharmacy</SelectItem>
              <SelectItem value="manager-admin">Manager/Admin</SelectItem>
            </SelectContent>
          </Select>
          
          <Button onClick={handlePrint} variant="outline" data-testid="button-print-manual">
            <Printer className="h-4 w-4 mr-2" />
            Print
          </Button>
        </div>
      </div>

      {isPrinting ? (
        <ManualContent />
      ) : (
        <ScrollArea className="flex-1">
          <ManualContent />
        </ScrollArea>
      )}
    </div>
  );
}
