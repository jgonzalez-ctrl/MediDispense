import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Printer, X, Camera, Download } from "lucide-react";
import { format } from "date-fns";
import html2canvas from "html2canvas";
import { useToast } from "@/hooks/use-toast";
import blissHealthLogo from "@assets/Web-RGB-New-Logo-BLISSHealth-Logo-B-Corp_1761678977724.png";
import PhotoCaptureModal from "./PhotoCaptureModal";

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
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [isPhotoCaptureOpen, setIsPhotoCaptureOpen] = useState(false);
  
  // Reset captured photo when modal closes or patient changes
  useEffect(() => {
    if (!isOpen) {
      setCapturedPhoto(null);
    }
  }, [isOpen]);
  
  useEffect(() => {
    setCapturedPhoto(null);
  }, [patientData.patientId]);
  
  const currentPhoto = capturedPhoto || patientData.photo;
  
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
    <>
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-full sm:max-w-4xl p-3 sm:p-6 print:max-w-none print:shadow-none" data-testid="dialog-patient-id-card">
        <DialogHeader className="print:hidden">
          <DialogTitle className="text-lg sm:text-xl">Patient ID Card Preview</DialogTitle>
        </DialogHeader>

        {/* ID Card Design - Based on BLISSHealth template */}
        <div className="print:p-0">
          <div
            id="patient-id-card"
            className="bg-white mx-auto rounded-2xl overflow-hidden shadow-lg print:shadow-none w-full max-w-[640px]"
            style={{
              aspectRatio: "16/10",
              fontFamily: "Arial, sans-serif"
            }}
          >
            {/* Header with logo */}
            <div className="bg-[#3a6d8c] h-16 sm:h-20 flex items-center justify-center px-4 sm:px-6">
              <div className="bg-white px-4 sm:px-8 py-1 sm:py-2 rounded">
                <img 
                  src={blissHealthLogo} 
                  alt="BLISSHealth Logo" 
                  className="h-8 sm:h-12"
                  crossOrigin="anonymous"
                />
              </div>
            </div>

            {/* Card Body */}
            <div className="flex flex-col sm:flex-row p-4 sm:p-6 gap-4 sm:gap-6">
              {/* Photo Section */}
              <div className="flex-shrink-0 mx-auto sm:mx-0">
                <div className="relative">
                  <div
                    className="rounded-2xl overflow-hidden bg-gray-200 w-40 h-40 sm:w-[220px] sm:h-[220px]"
                  >
                    {currentPhoto ? (
                      <img
                        src={currentPhoto}
                        alt={fullName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <Camera className="w-16 h-16" />
                      </div>
                    )}
                  </div>
                  {!currentPhoto && (
                    <Button
                      onClick={() => setIsPhotoCaptureOpen(true)}
                      variant="secondary"
                      size="sm"
                      className="absolute bottom-2 left-1/2 -translate-x-1/2 print:hidden"
                      data-testid="button-take-photo"
                    >
                      <Camera className="w-4 h-4 mr-2" />
                      Take Photo
                    </Button>
                  )}
                </div>
              </div>

              {/* Information Section */}
              <div className="flex-1 flex flex-col justify-center space-y-1 sm:space-y-2 text-center sm:text-left">
                <h2 className="text-2xl sm:text-5xl font-bold text-black leading-tight mb-1 sm:mb-2">
                  {fullName}
                </h2>

                <div className="space-y-1 sm:space-y-1.5 text-base sm:text-2xl">
                  <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2">
                    <span className="font-semibold text-black">Patient ID</span>
                    <span className="text-black sm:ml-2">{patientData.patientId}</span>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2">
                    <span className="font-semibold text-black">Date of Birth</span>
                    <span className="text-black sm:ml-2">{dobFormatted}</span>
                  </div>

                  <div className="mt-2 sm:mt-4 text-lg sm:text-2xl text-black font-semibold">
                    BLISSHealth Program
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2 mt-1 sm:mt-2">
                    <span className="font-bold text-black text-base sm:text-xl">ISSUED</span>
                    <span className="text-black sm:ml-2">{issuedDate}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="print:hidden flex flex-col sm:flex-row gap-2">
          <Button
            variant="outline"
            onClick={onClose}
            className="w-full sm:w-auto"
            data-testid="button-close-id-card"
          >
            <X className="w-4 h-4 mr-2" />
            Close
          </Button>
          <Button
            variant="secondary"
            onClick={handleDownload}
            className="w-full sm:w-auto"
            data-testid="button-download-id-card"
          >
            <Download className="w-4 h-4 mr-2" />
            Download ID Card
          </Button>
          <Button
            onClick={handlePrint}
            className="w-full sm:w-auto"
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

    {/* Photo Capture Modal */}
    <PhotoCaptureModal
      isOpen={isPhotoCaptureOpen}
      onClose={() => setIsPhotoCaptureOpen(false)}
      onCapture={(photoData) => {
        setCapturedPhoto(photoData);
        setIsPhotoCaptureOpen(false);
        toast({
          title: "Photo Captured",
          description: "Photo has been added to the ID card",
        });
      }}
      patientName={fullName}
    />
    </>
  );
}
