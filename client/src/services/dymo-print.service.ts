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
  private scriptLoaded = false;

  private constructor() {}

  public static getInstance(): DymoPrintService {
    if (!DymoPrintService.instance) {
      DymoPrintService.instance = new DymoPrintService();
    }
    return DymoPrintService.instance;
  }

  /**
   * Load DYMO script dynamically if not already loaded
   */
  private async loadDymoScript(): Promise<boolean> {
    return new Promise((resolve) => {
      // Check if script already loaded
      if (window.dymo && window.dymo.label && window.dymo.label.framework) {
        this.scriptLoaded = true;
        resolve(true);
        return;
      }

      // Check if script tag already exists
      const existingScript = document.querySelector('script[src*="dymo.connect.framework"]');
      if (existingScript) {
        // Script tag exists but not loaded yet, wait for it
        existingScript.addEventListener('load', () => {
          this.scriptLoaded = true;
          resolve(true);
        });
        existingScript.addEventListener('error', () => {
          console.error('Failed to load DYMO script');
          resolve(false);
        });
        return;
      }

      // Load script dynamically
      const script = document.createElement('script');
      script.src = '/dymo-sdk/dymo.connect.framework.js';
      script.async = true;
      
      script.onload = () => {
        console.log('📦 DYMO script loaded dynamically');
        this.scriptLoaded = true;
        resolve(true);
      };
      
      script.onerror = () => {
        console.error('❌ Failed to load DYMO script from /dymo-sdk/dymo.connect.framework.js');
        resolve(false);
      };
      
      document.body.appendChild(script);
    });
  }

  /**
   * Initialize Dymo Framework
   * Must be called before any printing operations
   */
  public async initialize(): Promise<boolean> {
    console.log('🔄 Initializing DYMO Framework...');
    
    // First, ensure script is loaded
    const scriptLoaded = await this.loadDymoScript();
    if (!scriptLoaded) {
      console.warn('⚠️  DYMO script could not be loaded.');
      console.warn('📝 Please install DYMO Connect software from: https://www.dymo.com/support');
      console.warn('📄 See DYMO_PRINTING_SETUP.md for detailed instructions');
      return false;
    }

    // Wait a bit for window.dymo to be available
    await new Promise(resolve => setTimeout(resolve, 100));

    return new Promise((resolve) => {
      // Check if Dymo framework is now available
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
        console.warn('⚠️  DYMO Framework not available after script load.');
        console.warn('📝 Please install DYMO Connect software from: https://www.dymo.com/support');
        console.warn('📄 See DYMO_PRINTING_SETUP.md for detailed instructions');
        console.warn('window.dymo:', window.dymo);
        resolve(false);
      }
    });
  }

  /**
   * Check if DYMO service is running
   * Tries HTTP first (to avoid SSL certificate issues), then HTTPS
   */
  public async checkService(): Promise<boolean> {
    // Try HTTP first (no SSL certificate issues)
    try {
      console.log('🔍 Checking DYMO service at http://localhost:41951...');
      const response = await fetch('http://localhost:41951/DYMO/DLS/Printing/StatusConnected', {
        method: 'GET',
        mode: 'no-cors'
      });
      // With no-cors, we can't check response.ok, so we assume success if no error
      console.log('📡 DYMO service check result: ✅ Available (HTTP)');
      return true;
    } catch (httpError) {
      console.log('⚠️ HTTP connection failed, trying HTTPS...');
    }

    // Try HTTPS as fallback
    try {
      console.log('🔍 Checking DYMO service at https://localhost:41951...');
      const response = await fetch('https://localhost:41951/DYMO/DLS/Printing/StatusConnected', {
        method: 'GET',
        mode: 'no-cors'
      });
      console.log('📡 DYMO service check result: ✅ Available (HTTPS)');
      return true;
    } catch (error) {
      console.error('❌ DYMO service error:', error);
      console.warn('⚠️ DYMO service not accessible. Make sure DYMO Connect is installed and running.');
      console.warn('ℹ️ The DYMO service should be accessible at http://localhost:41951 or https://localhost:41951');
      console.warn('📝 If you see SSL/certificate errors, visit https://localhost:41951 in a new tab and accept the security warning.');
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
