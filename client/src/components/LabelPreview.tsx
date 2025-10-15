import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, FileText } from 'lucide-react';
import { useDymoPrint } from '@/hooks/useDymoPrint';
import type { LabelData } from '@/services/dymo-print.service';

interface LabelPreviewProps {
  labelData: LabelData;
}

export function LabelPreview({ labelData }: LabelPreviewProps) {
  const { getLabelPreview, isReady } = useDymoPrint();
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadPreview = async () => {
      if (!isReady) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      const preview = await getLabelPreview(labelData);
      setPreviewImage(preview);
      setIsLoading(false);
    };

    loadPreview();
  }, [labelData, isReady, getLabelPreview]);

  if (!isReady) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Label Preview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-muted-foreground">
            DYMO printer not available. Install DYMO Connect to preview labels.
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <FileText className="h-4 w-4" />
          Label Preview
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : previewImage ? (
          <img 
            src={previewImage} 
            alt="Label Preview" 
            className="w-full border rounded-md"
          />
        ) : (
          <div className="text-sm text-muted-foreground">
            Unable to generate preview
          </div>
        )}
      </CardContent>
    </Card>
  );
}
