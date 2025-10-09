import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { ChevronRight, ChevronLeft, Check, BookOpen } from "lucide-react";
import { useLocation } from "wouter";

interface TrainingSlide {
  title: string;
  content: string;
}

interface TrainingContent {
  slides: TrainingSlide[];
}

interface TrainingModule {
  id: string;
  role: string;
  title: string;
  description: string;
  content: string;
  estimatedMinutes: number;
}

interface UserTraining {
  id: string;
  userId: string;
  moduleId: string;
  role: string;
  status: string;
  progress: number;
  module: TrainingModule;
}

export default function Training() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [slides, setSlides] = useState<TrainingSlide[]>([]);

  // Fetch pending training
  const { data: training, isLoading } = useQuery<UserTraining | null>({
    queryKey: ['/api/training/pending'],
  });

  // Parse content when training loads
  useEffect(() => {
    if (training?.module?.content) {
      try {
        const content: TrainingContent = JSON.parse(training.module.content);
        setSlides(content.slides || []);
        setCurrentSlide(0);
      } catch (error) {
        console.error("Error parsing training content:", error);
        toast({
          title: "Error",
          description: "Failed to load training content",
          variant: "destructive",
        });
      }
    }
  }, [training, toast]);

  // Update progress mutation
  const updateProgressMutation = useMutation({
    mutationFn: async (progress: number) => {
      if (!training) return;
      return apiRequest('/api/training/progress', {
        method: 'POST',
        body: JSON.stringify({
          moduleId: training.moduleId,
          progress,
        }),
      });
    },
  });

  // Complete training mutation
  const completeMutation = useMutation({
    mutationFn: async () => {
      if (!training) return;
      return apiRequest('/api/training/complete', {
        method: 'POST',
        body: JSON.stringify({
          moduleId: training.moduleId,
        }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/training/pending'] });
      toast({
        title: "Training Completed!",
        description: "You have successfully completed your training. This training is valid for 6 months.",
      });
      // Redirect to dashboard after completion
      setTimeout(() => {
        setLocation("/");
      }, 2000);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to complete training",
        variant: "destructive",
      });
    },
  });

  // Calculate progress percentage
  const progressPercentage = slides.length > 0 
    ? Math.round(((currentSlide + 1) / slides.length) * 100) 
    : 0;

  // Update progress when slide changes
  useEffect(() => {
    if (training && slides.length > 0) {
      updateProgressMutation.mutate(progressPercentage);
    }
  }, [currentSlide, progressPercentage]);

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    }
  };

  const handlePrevious = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  const handleComplete = () => {
    completeMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading training...</p>
        </div>
      </div>
    );
  }

  if (!training) {
    return (
      <div className="container mx-auto p-6 max-w-4xl">
        <Card>
          <CardHeader>
            <CardTitle>No Training Required</CardTitle>
            <CardDescription>
              You don't have any pending training at this time.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Your training is up to date. If you believe this is an error, please contact your administrator.
            </p>
          </CardContent>
          <CardFooter>
            <Button onClick={() => setLocation("/")}>
              Go to Dashboard
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  const isLastSlide = currentSlide === slides.length - 1;

  return (
    <div className="container mx-auto p-6 max-w-4xl" data-testid="page-training">
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <BookOpen className="h-6 w-6 text-primary" />
          <h1 className="text-2xl font-bold" data-testid="text-training-title">
            {training.module.title}
          </h1>
        </div>
        <p className="text-muted-foreground" data-testid="text-training-description">
          {training.module.description}
        </p>
        <div className="mt-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">
              Slide {currentSlide + 1} of {slides.length}
            </span>
            <span className="text-muted-foreground">
              {progressPercentage}% Complete
            </span>
          </div>
          <Progress value={progressPercentage} className="h-2" data-testid="progress-training" />
        </div>
      </div>

      <Card className="mb-6" data-testid="card-training-slide">
        <CardHeader>
          <CardTitle className="text-xl" data-testid="text-slide-title">
            {slides[currentSlide]?.title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-lg leading-relaxed" data-testid="text-slide-content">
            {slides[currentSlide]?.content}
          </p>
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentSlide === 0}
            data-testid="button-previous-slide"
          >
            <ChevronLeft className="h-4 w-4 mr-2" />
            Previous
          </Button>

          {!isLastSlide ? (
            <Button
              onClick={handleNext}
              data-testid="button-next-slide"
            >
              Next
              <ChevronRight className="h-4 w-4 ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handleComplete}
              disabled={completeMutation.isPending}
              className="bg-green-600 hover:bg-green-700"
              data-testid="button-complete-training"
            >
              <Check className="h-4 w-4 mr-2" />
              {completeMutation.isPending ? "Completing..." : "Complete Training"}
            </Button>
          )}
        </CardFooter>
      </Card>

      <div className="text-center text-sm text-muted-foreground">
        <p>
          Estimated time: {training.module.estimatedMinutes} minutes | 
          Training expires 6 months after completion
        </p>
      </div>
    </div>
  );
}
