import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useT } from "@/i18n/I18nContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Upload, FileText, CheckCircle2, XCircle, AlertCircle, Loader2 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function BillingImportPage() {
  console.log("🔍 BillingImportPage rendering");
  const t = useT();
  const { toast } = useToast();
  const { user, isLoading } = useAuth();
  console.log("👤 User:", user, "isLoading:", isLoading);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<{
    success: boolean;
    imported?: number;
    skipped?: number;
    totalRows?: number;
    errors?: string[];
    message?: string;
    error?: string;
  } | null>(null);

  // Show loading while checking permissions
  if (isLoading || !user) {
    return (
      <div className="container mx-auto p-6 flex justify-center items-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  // Check permissions and show access denied message
  if (user.role !== 'admin' && user.role !== 'manager') {
    return (
      <div className="container mx-auto p-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Only Admin and Manager users can import billing data. Please contact your administrator.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      // Validate file type
      if (!selectedFile.name.endsWith('.csv') && selectedFile.type !== 'text/csv') {
        toast({
          title: t("common.error"),
          description: "Please select a CSV file",
          variant: "destructive",
        });
        return;
      }
      
      // Validate file size (10MB max)
      const maxSize = 10 * 1024 * 1024;
      if (selectedFile.size > maxSize) {
        toast({
          title: t("common.error"),
          description: "File is too large. Maximum size: 10MB",
          variant: "destructive",
        });
        return;
      }
      
      setFile(selectedFile);
      setResult(null);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      toast({
        title: t("common.error"),
        description: "Please select a CSV file",
        variant: "destructive",
      });
      return;
    }

    setUploading(true);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/billing/cash-pay/import', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });

      const data = await response.json();
      
      setResult(data);

      if (data.success) {
        toast({
          title: t("common.success"),
          description: data.message || `Successfully imported ${data.imported} records`,
        });
      } else {
        toast({
          title: t("common.error"),
          description: data.error || "Error importing file",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error uploading file:", error);
      setResult({
        success: false,
        error: error instanceof Error ? error.message : "Error al subir el archivo"
      });
      toast({
        title: t("error"),
        description: "Error al subir el archivo",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setResult(null);
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Importar Datos de Billing</h1>
        <p className="text-muted-foreground">
          Sube archivos CSV con datos históricos de billing para importarlos a la base de datos
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Subir Archivo CSV</CardTitle>
          <CardDescription>
            El archivo debe contener las columnas: DATE, PATIENT ID, APPT TYPE, PROVIDER, INSURANCE, COPAY, DEDUCTIBLE, COINSURANCE, ALLOWANCE, BALANCE, INITIALS, NOTES, STATUS
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* File Upload Area */}
          <div className="border-2 border-dashed rounded-lg p-8 text-center">
            <input
              type="file"
              id="csv-file"
              accept=".csv"
              onChange={handleFileChange}
              className="hidden"
              disabled={uploading}
              data-testid="input-csv-file"
            />
            <label htmlFor="csv-file" className="cursor-pointer">
              <div className="flex flex-col items-center gap-3">
                {file ? (
                  <>
                    <FileText className="h-12 w-12 text-primary" />
                    <div>
                      <p className="font-medium">{file.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {(file.size / 1024).toFixed(2)} KB
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <Upload className="h-12 w-12 text-muted-foreground" />
                    <div>
                      <p className="font-medium">Haz clic para seleccionar un archivo CSV</p>
                      <p className="text-sm text-muted-foreground">
                        o arrastra y suelta aquí
                      </p>
                    </div>
                  </>
                )}
              </div>
            </label>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 justify-end">
            {file && (
              <Button
                variant="outline"
                onClick={handleReset}
                disabled={uploading}
                data-testid="button-reset"
              >
                Cancelar
              </Button>
            )}
            <Button
              onClick={handleUpload}
              disabled={!file || uploading}
              data-testid="button-upload"
            >
              {uploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Importando...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  Importar Datos
                </>
              )}
            </Button>
          </div>

          {/* Results */}
          {result && (
            <div className="space-y-4">
              {result.success ? (
                <Alert>
                  <CheckCircle2 className="h-4 w-4" />
                  <AlertDescription>
                    <div className="font-medium mb-2">{result.message}</div>
                    <div className="text-sm space-y-1">
                      <div>Total de filas procesadas: {result.totalRows}</div>
                      <div className="text-green-600">Registros importados: {result.imported}</div>
                      {(result.skipped ?? 0) > 0 && (
                        <div className="text-amber-600">Registros omitidos: {result.skipped}</div>
                      )}
                    </div>
                  </AlertDescription>
                </Alert>
              ) : (
                <Alert variant="destructive">
                  <XCircle className="h-4 w-4" />
                  <AlertDescription>
                    <div className="font-medium mb-2">Error al importar</div>
                    <div className="text-sm">{result.error || "Error desconocido"}</div>
                  </AlertDescription>
                </Alert>
              )}

              {/* Show errors if any */}
              {result.errors && result.errors.length > 0 && (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    <div className="font-medium mb-2">
                      Errores encontrados ({result.errors.length})
                    </div>
                    <div className="max-h-60 overflow-y-auto">
                      <ul className="text-sm space-y-1">
                        {result.errors.slice(0, 10).map((error, idx) => (
                          <li key={idx} className="text-destructive">
                            • {error}
                          </li>
                        ))}
                        {result.errors.length > 10 && (
                          <li className="text-muted-foreground">
                            ... y {result.errors.length - 10} errores más
                          </li>
                        )}
                      </ul>
                    </div>
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}

          {/* Instructions */}
          <div className="border-t pt-6" data-testid="section-instructions">
            <h3 className="font-semibold mb-3">Instrucciones</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li data-testid="instruction-columns">• El archivo CSV debe tener las columnas estándar de billing</li>
              <li data-testid="instruction-dates">• Las fechas deben estar en formato M/D/YYYY (ej: 9/2/2025)</li>
              <li data-testid="instruction-amounts">• Los montos pueden tener $ y paréntesis para valores negativos</li>
              <li data-testid="instruction-validation">• Los datos serán validados antes de importar</li>
              <li data-testid="instruction-size">• Tamaño máximo de archivo: 10MB</li>
              <li data-testid="instruction-permissions">• Solo usuarios Admin y Manager pueden importar datos</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
