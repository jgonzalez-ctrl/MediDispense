import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Printer, X, Camera, Download } from "lucide-react";
import { format } from "date-fns";
import html2canvas from "html2canvas";
import { useToast } from "@/hooks/use-toast";

interface PatientIDCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  patientData: {
    patientId: string;
    firstName: string;
    lastName: string;
    dob: Date | null;
    photo: string | null;
  };
}

export default function PatientIDCardModal({ isOpen, onClose, patientData }: PatientIDCardModalProps) {
  const { toast } = useToast();
  
  const handlePrint = () => {
    window.print();
  };

  const handleDownload = async () => {
    const cardElement = document.getElementById('patient-id-card');
    if (!cardElement) {
      toast({
        title: "Error",
        description: "ID card element not found",
        variant: "destructive"
      });
      return;
    }

    try {
      const canvas = await html2canvas(cardElement, {
        backgroundColor: '#ffffff',
        scale: 2, // Higher quality
        logging: false,
        useCORS: true
      });
      
      const link = document.createElement('a');
      const fileName = `ID_Card_${patientData.patientId}_${patientData.firstName}_${patientData.lastName}.png`;
      link.download = fileName;
      link.href = canvas.toDataURL('image/png');
      link.click();

      toast({
        title: "Success",
        description: "ID card downloaded successfully"
      });
    } catch (error) {
      console.error('Error downloading ID card:', error);
      toast({
        title: "Error",
        description: "Failed to download ID card",
        variant: "destructive"
      });
    }
  };

  const fullName = `${patientData.firstName} ${patientData.lastName}`;
  const issuedDate = format(new Date(), "MM/dd/yyyy");
  const dobFormatted = patientData.dob ? format(new Date(patientData.dob), "MM/dd/yyyy") : "N/A";

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl print:max-w-none print:shadow-none" data-testid="dialog-patient-id-card">
        <DialogHeader className="print:hidden">
          <DialogTitle>Patient ID Card Preview</DialogTitle>
        </DialogHeader>

        {/* ID Card Design - Based on BLISSHealth template */}
        <div className="print:p-0">
          <div
            id="patient-id-card"
            className="bg-white mx-auto rounded-2xl overflow-hidden shadow-lg print:shadow-none"
            style={{
              width: "640px",
              aspectRatio: "16/10",
              fontFamily: "Arial, sans-serif"
            }}
          >
            {/* Header with logo */}
            <div className="bg-[#3a6d8c] h-20 flex items-center justify-center px-6">
              <div className="bg-white px-12 py-3 rounded">
                <div className="flex items-center gap-2">
                  {/* Logo placeholder - you can replace with actual BLISSHealth logo */}
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-300 via-purple-300 to-green-300"></div>
                  <h1 className="text-3xl font-bold text-[#4a4a4a]">
                    <span className="text-black font-bold">BLISS</span>
                    <span className="font-normal text-gray-600">Health</span>
                  </h1>
                </div>
              </div>
            </div>

            {/* Card Body */}
            <div className="flex p-6 gap-6">
              {/* Photo Section */}
              <div className="flex-shrink-0">
                <div
                  className="rounded-2xl overflow-hidden bg-gray-200"
                  style={{
                    width: "220px",
                    height: "220px"
                  }}
                >
                  {patientData.photo ? (
                    <img
                      src={patientData.photo}
                      alt={fullName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      <Camera className="w-16 h-16" />
                    </div>
                  )}
                </div>
              </div>

              {/* Information Section */}
              <div className="flex-1 flex flex-col justify-center space-y-2">
                <h2 className="text-5xl font-bold text-black leading-tight mb-2">
                  {fullName}
                </h2>

                <div className="space-y-1.5 text-2xl">
                  <div className="flex items-baseline gap-2">
                    <span className="font-semibold text-black">Patient ID</span>
                    <span className="text-black ml-2">{patientData.patientId}</span>
                  </div>

                  <div className="flex items-baseline gap-2">
                    <span className="font-semibold text-black">Date of Birth</span>
                    <span className="text-black ml-2">{dobFormatted}</span>
                  </div>

                  <div className="mt-4 text-2xl text-black font-semibold">
                    BLISSHealth Program
                  </div>

                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="font-bold text-black text-xl">ISSUED</span>
                    <span className="text-black ml-2">{issuedDate}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="print:hidden flex gap-2">
          <Button
            variant="outline"
            onClick={onClose}
            data-testid="button-close-id-card"
          >
            <X className="w-4 h-4 mr-2" />
            Close
          </Button>
          <Button
            variant="secondary"
            onClick={handleDownload}
            data-testid="button-download-id-card"
          >
            <Download className="w-4 h-4 mr-2" />
            Download ID Card
          </Button>
          <Button
            onClick={handlePrint}
            data-testid="button-print-id-card"
          >
            <Printer className="w-4 h-4 mr-2" />
            Print ID Card
          </Button>
        </DialogFooter>
      </DialogContent>

      {/* Print styles */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #patient-id-card, #patient-id-card * {
            visibility: visible;
          }
          #patient-id-card {
            position: absolute;
            left: 50%;
            top: 50%;
            transform: translate(-50%, -50%);
          }
          @page {
            size: landscape;
            margin: 0.5in;
          }
        }
      `}</style>
    </Dialog>
  );
}
