import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { BookOpen, Users, Syringe, Heart, Pill, Shield } from "lucide-react";

export default function RoleManual() {
  return (
    <div className="h-full flex flex-col p-6 gap-6">
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-10 h-10 bg-primary rounded-md">
          <BookOpen className="h-5 w-5 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Role Manuals</h1>
          <p className="text-sm text-muted-foreground">User guides for each system role</p>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="space-y-6 pr-4">
          {/* Front Desk */}
          <Card data-testid="card-front-desk-manual">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                1. Front Desk (Recepción)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Role Description</h3>
                <p className="text-sm text-muted-foreground">
                  Front Desk staff are the first point of contact with patients. Their main function is to coordinate appointments and manage initial communication about prepared medication orders.
                </p>
              </div>
              
              <div>
                <h3 className="font-semibold mb-2">✅ Capabilities</h3>
                <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                  <li>View "Prepared" (Ready to Schedule) orders</li>
                  <li>Assign Appointments for medication pickup</li>
                  <li>Add Comments about patient interactions</li>
                  <li>View Dashboard with statistics and injection alerts</li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold mb-2">❌ Restrictions</h3>
                <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                  <li>Cannot edit insurance information</li>
                  <li>Cannot set dispensing dates</li>
                  <li>Cannot scan or add NDC codes</li>
                  <li>Cannot dispense medications</li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Main Workflows</h3>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p><strong>A. Schedule Pickup Appointment:</strong></p>
                  <ol className="list-decimal list-inside space-y-1 ml-4">
                    <li>Go to Dashboard</li>
                    <li>Locate patient order in "Ready to Schedule" status (green)</li>
                    <li>Click menu button (⋮) next to order</li>
                    <li>Select "Set Appointment"</li>
                    <li>Choose date and time</li>
                    <li>Save appointment</li>
                  </ol>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Nurse */}
          <Card data-testid="card-nurse-manual">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Syringe className="h-5 w-5" />
                2. Nurse (Enfermera/o)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Role Description</h3>
                <p className="text-sm text-muted-foreground">
                  Nurses are responsible for administering injections to patients and managing the physical dispensing process for injectable medications like Apretude and Cabenuva.
                </p>
              </div>
              
              <div>
                <h3 className="font-semibold mb-2">✅ Capabilities</h3>
                <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                  <li>View "Prepared" and "Dispensed" orders</li>
                  <li>Add Comments about patients or administration</li>
                  <li>Set Dispensing Dates</li>
                  <li>Check-In Patients for scheduled injections</li>
                  <li>Mark Injections as Administered</li>
                  <li>Full access to Injection Schedules management</li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Main Workflows</h3>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p><strong>A. Patient Check-In for Scheduled Injection:</strong></p>
                  <ol className="list-decimal list-inside space-y-1 ml-4">
                    <li>Go to Injection Schedules page</li>
                    <li>In "Upcoming Injections", locate patient</li>
                    <li>Verify patient has arrived</li>
                    <li>Click "Check In" button</li>
                    <li>System records check-in time automatically</li>
                  </ol>
                  
                  <p className="mt-3"><strong>B. Administer Injection:</strong></p>
                  <ol className="list-decimal list-inside space-y-1 ml-4">
                    <li>After check-in, prepare medication per protocol</li>
                    <li>Administer injection to patient</li>
                    <li>Click "Mark as Administered" button</li>
                    <li>Add notes if needed</li>
                    <li>Confirm action - system automatically schedules next injection</li>
                  </ol>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Injection Protocol</h3>
                <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                  <li><strong>First Injection (Day 0):</strong> Treatment start date</li>
                  <li><strong>Second Injection (Day 30):</strong> 30 days after first</li>
                  <li><strong>Subsequent Injections:</strong> Every 60 days after second</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Care Manager */}
          <Card data-testid="card-care-manager-manual">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5" />
                3. Care Manager (Gerente de Cuidado)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Role Description</h3>
                <p className="text-sm text-muted-foreground">
                  Care Managers specialize in caring for uninsured patients or those with BLISS CARES program. They coordinate medication access and manage insurance information for vulnerable populations.
                </p>
              </div>
              
              <div>
                <h3 className="font-semibold mb-2">✅ Capabilities</h3>
                <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                  <li>View Uninsured Patients (special filter for BLISS CARES)</li>
                  <li>Assign Appointments</li>
                  <li>Add Comments to document case follow-up</li>
                  <li>Edit Insurance Information</li>
                  <li>Check-In Patients for injections</li>
                  <li>Mark Injections as Administered</li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Main Workflows</h3>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p><strong>A. Update Insurance Information:</strong></p>
                  <ol className="list-decimal list-inside space-y-1 ml-4">
                    <li>Locate patient order</li>
                    <li>Click menu button (⋮)</li>
                    <li>Select "Edit Insurance"</li>
                    <li>Update Primary and/or Secondary Insurance</li>
                    <li>Save changes</li>
                  </ol>
                  
                  <p className="mt-3"><strong>Note about Insurance:</strong></p>
                  <ul className="list-disc list-inside space-y-1 ml-4">
                    <li>"BLISS CARES PROGRAM" = uninsured (for filtering)</li>
                    <li>"SLIDING FEE SCHEDULE" is hidden, shows secondary insurance instead</li>
                  </ul>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Best Practices</h3>
                <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                  <li>Review red badges (missed injections) daily for immediate intervention</li>
                  <li>Document all patient contacts</li>
                  <li>Update insurance info as soon as obtained</li>
                  <li>Coordinate with pharmacy about medication availability</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Pharmacy */}
          <Card data-testid="card-pharmacy-manual">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Pill className="h-5 w-5" />
                4. Pharmacy (Farmacia)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Role Description</h3>
                <p className="text-sm text-muted-foreground">
                  Pharmacy staff are the operational core of the system, responsible for verification, preparation, and dispensing of all medications. They have the highest level of operational access.
                </p>
              </div>
              
              <div>
                <h3 className="font-semibold mb-2">✅ Capabilities</h3>
                <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                  <li>View All Operational Orders (Pending, In Process, Prepared, Dispensed)</li>
                  <li>Sync with Snowflake to import orders</li>
                  <li>Assign Appointments</li>
                  <li>Edit Insurance when necessary</li>
                  <li>Set Dispensing Dates</li>
                  <li>Scan and Verify NDC codes</li>
                  <li>Dispense Medications</li>
                  <li>Manage Inventory (view and replenish stock)</li>
                  <li>View Reports</li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Main Workflows</h3>
                <div className="space-y-3 text-sm text-muted-foreground">
                  <div>
                    <p><strong>A. Sync with Snowflake (Import Orders):</strong></p>
                    <ol className="list-decimal list-inside space-y-1 ml-4">
                      <li>Go to Dashboard</li>
                      <li>Click "Sync Snowflake" button</li>
                      <li>Wait for sync confirmation</li>
                      <li>New orders appear in "Pending" status</li>
                    </ol>
                    <p className="text-xs italic mt-1">Important: System uses UPSERT - can sync multiple times without creating duplicates</p>
                  </div>

                  <div>
                    <p><strong>B. Process Pending Order:</strong></p>
                    <p className="ml-4 mb-1">Step 1: Verify NDC</p>
                    <ol className="list-decimal list-inside space-y-1 ml-8">
                      <li>Locate order in "Pending" status</li>
                      <li>Click "Confirm" button (✓)</li>
                      <li>Choose: Camera scan OR Manual entry</li>
                      <li>If match: Order moves to "In Process"</li>
                    </ol>
                    <p className="ml-4 mt-2 mb-1">Step 2: Prepare Medication</p>
                    <ol className="list-decimal list-inside space-y-1 ml-8">
                      <li>Physically prepare medication</li>
                      <li>Order automatically changes to "Prepared"</li>
                    </ol>
                    <p className="ml-4 mt-2 mb-1">Step 3: Dispense</p>
                    <ol className="list-decimal list-inside space-y-1 ml-8">
                      <li>When patient arrives, click "Dispense"</li>
                      <li>Verify patient identity</li>
                      <li>Complete dispensing</li>
                      <li>Order changes to "Dispensed"</li>
                    </ol>
                  </div>

                  <div>
                    <p><strong>C. Manage Inventory:</strong></p>
                    <ol className="list-decimal list-inside space-y-1 ml-4">
                      <li>Go to Inventory page</li>
                      <li>View current stock levels</li>
                      <li>Click "Refill" for medication</li>
                      <li>Enter quantity and reason</li>
                      <li>System records who, when, and amount</li>
                    </ol>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Best Practices</h3>
                <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                  <li>Always verify NDC codes before dispensing</li>
                  <li>Use scanning when possible for accuracy</li>
                  <li>Review stock levels daily</li>
                  <li>Document all replenishments with clear reasons</li>
                  <li>Report discrepancies immediately</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Manager/Admin */}
          <Card data-testid="card-manager-admin-manual">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                5. Manager/Admin (Gerente/Administrador)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Role Description</h3>
                <p className="text-sm text-muted-foreground">
                  Managers and Admins have full system access. They are responsible for supervision, auditing, user management, and high-level problem resolution.
                </p>
              </div>
              
              <div>
                <h3 className="font-semibold mb-2">✅ Full Access - Everything</h3>
                <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                  <li>View ALL Orders (no restrictions)</li>
                  <li>All Pharmacy capabilities</li>
                  <li>View Complete Audit Logs</li>
                  <li>Manage Users (create, edit, delete)</li>
                  <li>Full Inventory Control</li>
                  <li>Access to All Reports and Analytics</li>
                  <li>Complete Injection Schedules control</li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Main Workflows</h3>
                <div className="space-y-3 text-sm text-muted-foreground">
                  <div>
                    <p><strong>A. User Management:</strong></p>
                    <ol className="list-decimal list-inside space-y-1 ml-4">
                      <li>Go to Users page</li>
                      <li>Click "Add User"</li>
                      <li>Enter: name, username, email, password</li>
                      <li>Select Role: Front Desk, Nurse, Care Manager, Pharmacy, Manager, Admin</li>
                      <li>Save - permissions update automatically</li>
                    </ol>
                  </div>

                  <div>
                    <p><strong>B. Review Audit Logs:</strong></p>
                    <ol className="list-decimal list-inside space-y-1 ml-4">
                      <li>Go to Audit Logs</li>
                      <li>View complete record of: dispensations, order changes, NDC scans, modifications</li>
                      <li>Filter by: action type, user, date range, patient, medication</li>
                      <li>Investigate irregularities</li>
                      <li>Take corrective action per policy</li>
                    </ol>
                  </div>

                  <div>
                    <p><strong>C. Daily Operations Supervision:</strong></p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>Monitor all orders (unfiltered view)</li>
                      <li>Review real-time metrics</li>
                      <li>Monitor Injection Schedules compliance</li>
                      <li>Intervene in cases of multiple no-shows</li>
                      <li>Review system notifications</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Administrative Responsibilities</h3>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <p><strong>Daily:</strong></p>
                  <ul className="list-disc list-inside ml-4">
                    <li>Review general dashboard</li>
                    <li>Monitor injection schedules</li>
                    <li>Review critical alerts</li>
                  </ul>
                  <p><strong>Weekly:</strong></p>
                  <ul className="list-disc list-inside ml-4">
                    <li>Generate dispensing reports</li>
                    <li>Review inventory levels</li>
                    <li>Analyze audit logs for irregularities</li>
                  </ul>
                  <p><strong>Monthly:</strong></p>
                  <ul className="list-disc list-inside ml-4">
                    <li>Complete reports analysis</li>
                    <li>Process efficiency evaluation</li>
                    <li>Inventory planning</li>
                    <li>User access review</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* General Guide */}
          <Card data-testid="card-general-guide">
            <CardHeader>
              <CardTitle>Badge and Alert Guide (All Roles)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Order Status Badges</h3>
                <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                  <li><strong>PENDING</strong> (Yellow): New order, awaiting processing</li>
                  <li><strong>IN_PROCESS</strong> (Blue): NDC verified, medication being prepared</li>
                  <li><strong>Ready to Schedule</strong> (Green): Medication prepared, ready for appointment</li>
                  <li><strong>DISPENSED</strong> (Gray): Medication delivered to patient</li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Injection Badges (Dashboard)</h3>
                <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                  <li><strong>Injection Due Soon</strong> (Blue): Patient has injection scheduled within 30 days</li>
                  <li><strong>Missed Injection</strong> (Red): Patient did not show for scheduled injection</li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Special Indicators</h3>
                <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                  <li><strong>Red Status Badge</strong>: Order has important comments</li>
                  <li><strong>Green Status Badge</strong>: Order has scheduled appointment</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Glossary */}
          <Card data-testid="card-glossary">
            <CardHeader>
              <CardTitle>Glossary of Terms</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="text-sm space-y-2">
                <div>
                  <dt className="font-semibold">NDC (National Drug Code)</dt>
                  <dd className="text-muted-foreground ml-4">Unique medication identification code</dd>
                </div>
                <div>
                  <dt className="font-semibold">Snowflake</dt>
                  <dd className="text-muted-foreground ml-4">External system from which orders are imported</dd>
                </div>
                <div>
                  <dt className="font-semibold">Check-In</dt>
                  <dd className="text-muted-foreground ml-4">Register patient arrival for injection</dd>
                </div>
                <div>
                  <dt className="font-semibold">BLISS CARES PROGRAM</dt>
                  <dd className="text-muted-foreground ml-4">Assistance program for uninsured patients</dd>
                </div>
                <div>
                  <dt className="font-semibold">Audit Log</dt>
                  <dd className="text-muted-foreground ml-4">Record of all actions in the system</dd>
                </div>
                <div>
                  <dt className="font-semibold">UPSERT</dt>
                  <dd className="text-muted-foreground ml-4">Update if exists, insert if not (prevents duplicates)</dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <div className="text-center py-4 text-sm text-muted-foreground">
            <p>Last updated: October 2025</p>
            <p>PharmDispense System v1.0</p>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
