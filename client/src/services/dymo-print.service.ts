// Dymo Label Printing Service
// This service handles communication with DYMO Connect Framework
// Requirements: DYMO Connect software must be installed on the user's computer

declare global {
  interface Window {
    dymo: any;
  }
}

export interface LabelData {
  patientId: string;
  patientName: string;
  ndc: string;
  confirmationDate: string;
  medicationName?: string;
}

export class DymoPrintService {
  private static instance: DymoPrintService;
  private isInitialized = false;
  private dymo: any;

  private constructor() {}

  public static getInstance(): DymoPrintService {
    if (!DymoPrintService.instance) {
      DymoPrintService.instance = new DymoPrintService();
    }
    return DymoPrintService.instance;
  }

  /**
   * Initialize Dymo Framework
   * Must be called before any printing operations
   */
  public async initialize(): Promise<boolean> {
    return new Promise((resolve) => {
      console.log('🔄 Checking DYMO Framework...');
      console.log('window.dymo exists:', !!window.dymo);
      
      // Check if Dymo framework is already loaded
      if (window.dymo && window.dymo.label && window.dymo.label.framework) {
        this.dymo = window.dymo.label.framework;
        console.log('✅ DYMO Framework found, initializing...');
        
        // Initialize framework
        this.dymo.init(() => {
          console.log('✅ DYMO Framework initialized successfully');
          this.isInitialized = true;
          resolve(true);
        });
      } else {
        console.warn('⚠️  DYMO Framework not loaded.');
        console.warn('📝 Please install DYMO Connect software from: https://www.dymo.com/support');
        console.warn('📄 See DYMO_PRINTING_SETUP.md for detailed instructions');
        console.warn('Current window.dymo:', window.dymo);
        resolve(false);
      }
    });
  }

  /**
   * Check if DYMO service is running
   */
  public async checkService(): Promise<boolean> {
    try {
      const response = await fetch('https://localhost:41951/DYMO/DLS/Printing/Check', {
        method: 'GET',
        mode: 'cors'
      });
      return response.ok;
    } catch (error) {
      console.warn('DYMO service not accessible. Make sure DYMO Connect is installed and running.');
      return false;
    }
  }

  /**
   * Get available DYMO printers
   */
  public getPrinters(): any[] {
    if (!this.isInitialized || !this.dymo) {
      console.error('DYMO Framework not initialized');
      return [];
    }

    const printers = this.dymo.getPrinters();
    
    // Filter only LabelWriter printers
    return printers.filter((printer: any) => 
      printer.printerType === 'LabelWriterPrinter'
    );
  }

  /**
   * Create medication confirmation label XML
   * Label format: 30252 Address Label (1-1/8" x 3-1/2")
   */
  private createLabelXml(data: LabelData): string {
    const { patientId, patientName, ndc, confirmationDate, medicationName } = data;
    
    return `<?xml version="1.0" encoding="utf-8"?>
<DieCutLabel Version="8.0" Units="twips">
  <PaperOrientation>Landscape</PaperOrientation>
  <Id>Address</Id>
  <PaperName>30252 Address</PaperName>
  <DrawCommands/>
  <ObjectInfo>
    <TextObject>
      <Name>TITLE</Name>
      <ForeColor Alpha="255" Red="0" Green="0" Blue="0" />
      <BackColor Alpha="0" Red="255" Green="255" Blue="255" />
      <LinkedObjectName/>
      <Rotation>Rotation0</Rotation>
      <IsMirrored>False</IsMirrored>
      <IsVariable>False</IsVariable>
      <HorizontalAlignment>Center</HorizontalAlignment>
      <VerticalAlignment>Top</VerticalAlignment>
      <TextFitMode>ShrinkToFit</TextFitMode>
      <UseFullFontHeight>True</UseFullFontHeight>
      <Verticalized>False</Verticalized>
      <StyledText>
        <Element>
          <String>MEDICATION CONFIRMED</String>
          <Attributes>
            <Font Family="Arial" Size="10" Bold="True" Italic="False" Underline="False" Strikeout="False" />
            <ForeColor Alpha="255" Red="0" Green="0" Blue="0" />
          </Attributes>
        </Element>
      </StyledText>
    </TextObject>
    <TextObject>
      <Name>PATIENT_INFO</Name>
      <ForeColor Alpha="255" Red="0" Green="0" Blue="0" />
      <BackColor Alpha="0" Red="255" Green="255" Blue="255" />
      <LinkedObjectName/>
      <Rotation>Rotation0</Rotation>
      <IsMirrored>False</IsMirrored>
      <IsVariable>True</IsVariable>
      <HorizontalAlignment>Left</HorizontalAlignment>
      <VerticalAlignment>Middle</VerticalAlignment>
      <TextFitMode>ShrinkToFit</TextFitMode>
      <UseFullFontHeight>True</UseFullFontHeight>
      <Verticalized>False</Verticalized>
      <StyledText>
        <Element>
          <String>Patient: ${patientName}
ID: ${patientId}
NDC: ${ndc}${medicationName ? '\nMedication: ' + medicationName : ''}
Date: ${confirmationDate}</String>
          <Attributes>
            <Font Family="Arial" Size="8" Bold="False" Italic="False" Underline="False" Strikeout="False" />
            <ForeColor Alpha="255" Red="0" Green="0" Blue="0" />
          </Attributes>
        </Element>
      </StyledText>
    </TextObject>
  </ObjectInfo>
</DieCutLabel>`;
  }

  /**
   * Print medication confirmation label
   */
  public async printLabel(data: LabelData, printerName?: string): Promise<{ success: boolean; message: string }> {
    if (!this.isInitialized) {
      const initialized = await this.initialize();
      if (!initialized) {
        return {
          success: false,
          message: 'DYMO Framework not available. Please install DYMO Connect software.'
        };
      }
    }

    try {
      const printers = this.getPrinters();
      
      if (printers.length === 0) {
        return {
          success: false,
          message: 'No DYMO LabelWriter printers found. Please check your printer connection.'
        };
      }

      // Use specified printer or first available
      const targetPrinter = printerName || printers[0].name;
      
      // Create label from XML
      const labelXml = this.createLabelXml(data);
      const label = this.dymo.openLabelXml(labelXml);
      
      // Print label
      label.print(targetPrinter);
      
      console.log(`✅ Label printed successfully to ${targetPrinter}`);
      
      return {
        success: true,
        message: `Label printed to ${targetPrinter}`
      };
    } catch (error) {
      console.error('Error printing label:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Unknown printing error'
      };
    }
  }

  /**
   * Get label preview as base64 PNG
   */
  public async getLabelPreview(data: LabelData): Promise<string | null> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      const labelXml = this.createLabelXml(data);
      const label = this.dymo.openLabelXml(labelXml);
      const pngData = label.render();
      
      return `data:image/png;base64,${pngData}`;
    } catch (error) {
      console.error('Error generating preview:', error);
      return null;
    }
  }
}

// Export singleton instance
export const dymoPrintService = DymoPrintService.getInstance();
