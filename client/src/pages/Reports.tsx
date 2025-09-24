import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Calendar, FileText, Package, Users, TrendingUp, Download } from "lucide-react";
import { fetchDispensedMedicationsReport, fetchPatientMedicationHistory, fetchDispensedMedicationsByDate } from "@/api";

export default function Reports() {
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days ago
    end: new Date().toISOString().split('T')[0] // today
  });
  const [selectedPatientId, setSelectedPatientId] = useState("");

  // Dispensed medications report
  const { data: dispensedReport = [], isLoading: loadingDispensed } = useQuery({
    queryKey: ['/api/reports/dispensed-medications', dateRange.start, dateRange.end],
    queryFn: () => fetchDispensedMedicationsReport(dateRange.start, dateRange.end),
  });

  // Patient medication history
  const { data: patientHistory = [], isLoading: loadingPatientHistory } = useQuery({
    queryKey: ['/api/reports/patient-medication-history', selectedPatientId],
    queryFn: () => fetchPatientMedicationHistory(selectedPatientId),
    enabled: !!selectedPatientId,
  });

  // Dispensed by date report
  const { data: dateReport = [], isLoading: loadingDateReport } = useQuery({
    queryKey: ['/api/reports/dispensed-by-date', dateRange.start, dateRange.end],
    queryFn: () => fetchDispensedMedicationsByDate(dateRange.start, dateRange.end),
  });

  // Calculate summary statistics (data comes pre-aggregated from SQL)
  const totalMedicationsDispensed = dispensedReport.reduce((sum, item) => sum + Number(item.totalDispensed || 0), 0);
  const totalPatientsServed = dispensedReport.reduce((sum, item) => sum + Number(item.patientsServed || 0), 0);
  const uniqueMedicationsDispensed = dispensedReport.length;

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight" data-testid="text-reports-title">
              Reportes de Medicamentos Dispensados
            </h1>
            <p className="text-muted-foreground">
              Análisis y seguimiento de medicamentos dispensados a pacientes
            </p>
          </div>
        </div>

        {/* Date Range Controls */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Rango de Fechas
            </CardTitle>
            <CardDescription>
              Seleccionar el período de tiempo para los reportes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 items-end">
              <div className="grid w-full max-w-sm items-center gap-1.5">
                <Label htmlFor="start-date">Fecha Inicio</Label>
                <Input
                  id="start-date"
                  type="date"
                  value={dateRange.start}
                  onChange={(e) => setDateRange(prev => ({...prev, start: e.target.value}))}
                  data-testid="input-start-date"
                />
              </div>
              <div className="grid w-full max-w-sm items-center gap-1.5">
                <Label htmlFor="end-date">Fecha Fin</Label>
                <Input
                  id="end-date"
                  type="date"
                  value={dateRange.end}
                  onChange={(e) => setDateRange(prev => ({...prev, end: e.target.value}))}
                  data-testid="input-end-date"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Summary Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Dispensado</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-total-dispensed">
                {totalMedicationsDispensed}
              </div>
              <p className="text-xs text-muted-foreground">Unidades en el período</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pacientes Atendidos</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-patients-served">
                {totalPatientsServed}
              </div>
              <p className="text-xs text-muted-foreground">Pacientes únicos</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Medicamentos Únicos</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-unique-medications">
                {uniqueMedicationsDispensed}
              </div>
              <p className="text-xs text-muted-foreground">Diferentes medicamentos</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Promedio por Paciente</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="text-average-per-patient">
                {totalPatientsServed > 0 ? Math.round((totalMedicationsDispensed / totalPatientsServed) * 100) / 100 : 0}
              </div>
              <p className="text-xs text-muted-foreground">Unidades por paciente</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="medications" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="medications" data-testid="tab-medications-report">
              Por Medicamento
            </TabsTrigger>
            <TabsTrigger value="timeline" data-testid="tab-timeline-report">
              Por Fecha
            </TabsTrigger>
            <TabsTrigger value="patient" data-testid="tab-patient-report">
              Historial Paciente
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="medications" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Reporte por Medicamento</CardTitle>
                <CardDescription>
                  Estadísticas detalladas de dispensación por medicamento
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loadingDispensed ? (
                  <div className="flex items-center justify-center py-8">
                    <p className="text-muted-foreground">Cargando reporte...</p>
                  </div>
                ) : dispensedReport.length === 0 ? (
                  <div className="text-center py-8">
                    <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-semibold mb-2">Sin datos</h3>
                    <p className="text-muted-foreground">
                      No hay medicamentos dispensados en el período seleccionado.
                    </p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Medicamento</TableHead>
                        <TableHead>NDC</TableHead>
                        <TableHead>Total Dispensado</TableHead>
                        <TableHead>Pacientes Servidos</TableHead>
                        <TableHead>Promedio por Paciente</TableHead>
                        <TableHead>Última Dispensación</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {dispensedReport.map((medication) => (
                        <TableRow key={medication.medicationId} data-testid={`row-medication-${medication.medicationId}`}>
                          <TableCell>
                            <div>
                              <div className="font-medium">{medication.medicationName}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <code className="text-xs bg-muted px-2 py-1 rounded">
                              {medication.ndc}
                            </code>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {Number(medication.totalDispensed || 0)} unidades
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <span className="font-medium">{Number(medication.patientsServed || 0)}</span>
                          </TableCell>
                          <TableCell>
                            <span>{Number(medication.averagePerPatient || 0)}</span>
                          </TableCell>
                          <TableCell>
                            <span className="text-sm text-muted-foreground">
                              {new Date(medication.lastDispensed).toLocaleDateString()}
                            </span>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="timeline" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Reporte por Fecha</CardTitle>
                <CardDescription>
                  Actividad de dispensación día por día
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loadingDateReport ? (
                  <div className="flex items-center justify-center py-8">
                    <p className="text-muted-foreground">Cargando reporte...</p>
                  </div>
                ) : dateReport.length === 0 ? (
                  <div className="text-center py-8">
                    <Calendar className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-lg font-semibold mb-2">Sin actividad</h3>
                    <p className="text-muted-foreground">
                      No hay actividad de dispensación en el período seleccionado.
                    </p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Fecha</TableHead>
                        <TableHead>Pacientes Atendidos</TableHead>
                        <TableHead>Unidades Dispensadas</TableHead>
                        <TableHead>Medicamentos Únicos</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {dateReport.map((dayReport, index) => (
                        <TableRow key={dayReport.date} data-testid={`row-date-${index}`}>
                          <TableCell>
                            <div className="font-medium">
                              {new Date(dayReport.date).toLocaleDateString()}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {Number(dayReport.patientsServed || 0)} pacientes
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <span className="font-medium">{Number(dayReport.totalUnitsDispensed || 0)}</span>
                          </TableCell>
                          <TableCell>
                            <span>{Number(dayReport.uniqueMedications || 0)}</span>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="patient" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Historial de Paciente</CardTitle>
                <CardDescription>
                  Buscar historial de medicamentos dispensados por paciente
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-4">
                  <div className="grid w-full max-w-sm items-center gap-1.5">
                    <Label htmlFor="patient-id">ID de Paciente</Label>
                    <Input
                      id="patient-id"
                      placeholder="Ingrese ID del paciente..."
                      value={selectedPatientId}
                      onChange={(e) => setSelectedPatientId(e.target.value)}
                      data-testid="input-patient-id"
                    />
                  </div>
                  <Button 
                    onClick={() => setSelectedPatientId('')}
                    variant="outline"
                    className="mt-6"
                  >
                    Limpiar
                  </Button>
                </div>

                {selectedPatientId && (
                  loadingPatientHistory ? (
                    <div className="flex items-center justify-center py-8">
                      <p className="text-muted-foreground">Cargando historial...</p>
                    </div>
                  ) : patientHistory.length === 0 ? (
                    <div className="text-center py-8">
                      <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                      <h3 className="text-lg font-semibold mb-2">Sin historial</h3>
                      <p className="text-muted-foreground">
                        No se encontró historial de medicamentos para este paciente.
                      </p>
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Medicamento</TableHead>
                          <TableHead>NDC</TableHead>
                          <TableHead>Cantidad</TableHead>
                          <TableHead>Fecha Dispensación</TableHead>
                          <TableHead>Ubicación</TableHead>
                          <TableHead>Lote</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {patientHistory.map((record, index) => (
                          <TableRow key={record.orderId} data-testid={`row-patient-history-${index}`}>
                            <TableCell>
                              <div className="font-medium">{record.medicationName}</div>
                            </TableCell>
                            <TableCell>
                              <code className="text-xs bg-muted px-2 py-1 rounded">
                                {record.ndc}
                              </code>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">{record.quantity} unidades</Badge>
                            </TableCell>
                            <TableCell>
                              <span className="text-sm">
                                {new Date(record.dispensedDate).toLocaleString()}
                              </span>
                            </TableCell>
                            <TableCell>
                              <Badge variant="secondary">{record.location}</Badge>
                            </TableCell>
                            <TableCell>
                              <span className="text-sm text-muted-foreground">
                                {record.lotNumber || 'N/A'}
                              </span>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}