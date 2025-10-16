import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronLeft, ChevronRight, CheckCircle, BookOpen, X } from "lucide-react";
import { getRoleGuide, type RoleGuide } from "@/lib/role-guides";
import { useAuth } from "@/hooks/useAuth";

interface RoleGuideProps {
  open: boolean;
  onClose: () => void;
  onComplete?: () => void;
}

export default function RoleGuide({ open, onClose, onComplete }: RoleGuideProps) {
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(0);
  const [guide, setGuide] = useState<RoleGuide | null>(null);

  useEffect(() => {
    if (user?.role) {
      const roleGuide = getRoleGuide(user.role);
      setGuide(roleGuide);
      setCurrentStep(0);
    }
  }, [user]);

  if (!guide) return null;

  const isLastStep = currentStep === guide.steps.length - 1;
  const isFirstStep = currentStep === 0;

  const handleNext = () => {
    if (!isLastStep) {
      setCurrentStep(currentStep + 1);
    } else {
      // User completed all steps - call onComplete if provided, otherwise onClose
      if (onComplete) {
        onComplete();
      } else {
        onClose();
      }
    }
  };

  const handlePrevious = () => {
    if (!isFirstStep) {
      setCurrentStep(currentStep - 1);
    }
  };

  const step = guide.steps[currentStep];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl" data-testid="dialog-role-guide">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              <DialogTitle data-testid="text-guide-title">
                {guide.role} Quick Start Guide
              </DialogTitle>
            </div>
            <Badge variant="outline" data-testid="badge-step-progress">
              Step {currentStep + 1} of {guide.steps.length}
            </Badge>
          </div>
          {isFirstStep && (
            <DialogDescription className="pt-2" data-testid="text-welcome-message">
              {guide.welcome}
            </DialogDescription>
          )}
        </DialogHeader>

        <div className="py-6">
          <Card className="border-primary/20">
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-semibold">
                      {currentStep + 1}
                    </div>
                  </div>
                  <div className="flex-1 space-y-2">
                    <h3 className="text-lg font-semibold" data-testid="text-step-title">
                      {step.title}
                    </h3>
                    <p className="text-muted-foreground" data-testid="text-step-description">
                      {step.description}
                    </p>
                    {step.action && (
                      <div className="mt-3 p-3 bg-primary/5 rounded-md border border-primary/20">
                        <p className="text-sm font-medium flex items-center gap-2" data-testid="text-step-action">
                          <CheckCircle className="h-4 w-4 text-primary" />
                          Action: {step.action}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Progress dots */}
          <div className="flex justify-center gap-2 mt-6">
            {guide.steps.map((_, index) => (
              <div
                key={index}
                className={`rounded-full transition-all ${
                  index === currentStep
                    ? "w-8 h-2 bg-primary"
                    : "w-2 h-2 bg-muted"
                }`}
                data-testid={`indicator-step-dot-${index}`}
                aria-label={`Step ${index + 1} ${index === currentStep ? 'current' : ''}`}
              />
            ))}
          </div>
        </div>

        <DialogFooter>
          <div className="flex justify-between w-full">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={isFirstStep}
              data-testid="button-previous-step"
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Previous
            </Button>
            <Button
              variant="ghost"
              onClick={onClose}
              data-testid="button-close-guide"
            >
              <X className="h-4 w-4 mr-1" />
              Close
            </Button>
            <Button
              onClick={handleNext}
              data-testid="button-next-step"
            >
              {isLastStep ? (
                <>
                  <CheckCircle className="h-4 w-4 mr-1" />
                  Got it!
                </>
              ) : (
                <>
                  Next
                  <ChevronRight className="h-4 w-4 ml-1" />
                </>
              )}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
