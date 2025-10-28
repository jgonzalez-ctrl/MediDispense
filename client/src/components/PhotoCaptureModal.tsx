import { useState, useRef, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Camera, X, RotateCcw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface PhotoCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (photoData: string) => void;
  patientName: string;
}

export default function PhotoCaptureModal({ isOpen, onClose, onCapture, patientName }: PhotoCaptureModalProps) {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen && !capturedPhoto) {
      startCamera();
    }

    return () => {
      stopCamera();
    };
  }, [isOpen, capturedPhoto]);

  const startCamera = async () => {
    try {
      setIsLoading(true);
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 640 },
          height: { ideal: 480 }
        }
      });

      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (error) {
      console.error("Error accessing camera:", error);
      toast({
        title: "Camera Error",
        description: "Unable to access camera. Please check permissions.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");

    if (!context) return;

    // Set canvas size to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Draw video frame to canvas
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Convert to base64
    const photoData = canvas.toDataURL("image/jpeg", 0.8);
    setCapturedPhoto(photoData);
    stopCamera();
  };

  const retakePhoto = () => {
    setCapturedPhoto(null);
    startCamera();
  };

  const handleConfirm = () => {
    if (capturedPhoto) {
      onCapture(capturedPhoto);
      handleClose();
    }
  };

  const handleClose = () => {
    setCapturedPhoto(null);
    stopCamera();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-full sm:max-w-2xl p-4 sm:p-6" data-testid="dialog-photo-capture">
        <DialogHeader>
          <DialogTitle className="text-lg sm:text-xl">Take Patient Photo</DialogTitle>
          <DialogDescription className="text-sm sm:text-base">
            Take a photo of {patientName} for their ID card
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 sm:space-y-4">
          <div className="relative bg-muted rounded-lg overflow-hidden" style={{ aspectRatio: "4/3" }}>
            {!capturedPhoto ? (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                  data-testid="video-camera-feed"
                />
                <canvas ref={canvasRef} className="hidden" />
                
                {isLoading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-background/50">
                    <p className="text-sm text-muted-foreground">Starting camera...</p>
                  </div>
                )}

                {/* Camera guides */}
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute inset-0 border-2 border-primary/30 m-8 rounded-lg"></div>
                  <div className="absolute bottom-4 left-0 right-0 text-center">
                    <p className="text-sm text-white bg-black/50 inline-block px-3 py-1 rounded">
                      Position face within frame
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <img
                src={capturedPhoto}
                alt="Captured patient photo"
                className="w-full h-full object-cover"
                data-testid="img-captured-photo"
              />
            )}
          </div>
        </div>

        <DialogFooter className="flex flex-col sm:flex-row gap-2">
          <Button
            variant="outline"
            onClick={handleClose}
            className="w-full sm:w-auto"
            data-testid="button-cancel-photo"
          >
            <X className="w-4 h-4 mr-2" />
            Cancel
          </Button>

          {!capturedPhoto ? (
            <Button
              onClick={capturePhoto}
              disabled={isLoading || !stream}
              className="w-full sm:w-auto"
              data-testid="button-capture-photo"
            >
              <Camera className="w-4 h-4 mr-2" />
              Take Photo
            </Button>
          ) : (
            <>
              <Button
                variant="outline"
                onClick={retakePhoto}
                className="w-full sm:w-auto"
                data-testid="button-retake-photo"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Retake
              </Button>
              <Button
                onClick={handleConfirm}
                className="w-full sm:w-auto"
                data-testid="button-confirm-photo"
              >
                Use This Photo
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
