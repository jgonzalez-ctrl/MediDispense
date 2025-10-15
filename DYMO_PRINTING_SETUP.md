# DYMO Label Printing Setup Guide

## Overview
PharmDispense includes automatic label printing for medication confirmation using DYMO LabelWriter printers. When you confirm a medication's arrival by entering its NDC code, the system automatically prints a label containing:

- Patient ID
- Patient Name
- NDC Code
- Confirmation Date
- Medication Name

## Requirements

### Hardware
- **DYMO LabelWriter 450 Turbo** (or compatible model)
- USB connection to your computer
- Label rolls (recommended: 30252 Address Labels - 1-1/8" x 3-1/2")

### Software
- **DYMO Connect** software (replaces legacy DYMO Label Software)
- Compatible with Windows and macOS

## Installation Steps

### Step 1: Install DYMO Connect Software

1. Download DYMO Connect from the official website:
   - Visit: https://www.dymo.com/support
   - Search for "DYMO Connect"
   - Download the version for your operating system

2. Run the installer and follow the on-screen instructions

3. Connect your DYMO LabelWriter printer via USB

4. Verify the printer is detected by DYMO Connect

### Step 2: Configure Web Service

DYMO Connect runs a local web service that allows web applications to print labels.

1. After installation, the service should start automatically
2. The service runs on: `https://localhost:41951`
3. **Accept the SSL certificate** when prompted by your browser:
   - Navigate to: `https://localhost:41951/DYMO/DLS/Printing/Check`
   - Click "Advanced" or "Show Details"
   - Click "Proceed to localhost" or "Accept the Risk"

### Step 3: Verify Setup in PharmDispense

1. Log into PharmDispense
2. Open any order and click "Confirm Medication Arrival"
3. Look for the green "Label printer ready" indicator
   - ✅ Green checkmark = Printer is ready
   - ❌ No indicator = Printer not detected

## Usage

### Automatic Printing

When you confirm a medication's arrival:

1. Enter or scan the NDC code
2. Click "Confirm Arrival"
3. The system automatically prints a label
4. You'll see a toast notification: "Label Printed" (success) or "Print Warning" (error)

### Manual Printing

If automatic printing fails, you can:
1. Check that DYMO Connect is running
2. Verify the printer is connected and has labels
3. Restart DYMO Connect service
4. Try the confirmation process again

## Troubleshooting

### "DYMO printer not ready" Error

**Problem**: The label printer indicator doesn't appear

**Solutions**:
1. ✅ Ensure DYMO Connect software is installed and running
2. ✅ Check that your DYMO LabelWriter is connected via USB
3. ✅ Verify the printer is powered on
4. ✅ Accept the SSL certificate at `https://localhost:41951`
5. ✅ Restart the DYMO Connect service:
   - **Windows**: Task Manager → Services → Restart "DYMO Connect Service"
   - **Mac**: System Preferences → DYMO Connect → Restart Service

### "No DYMO printers found" Error

**Problem**: DYMO Connect is running but no printers are detected

**Solutions**:
1. Check USB connection
2. Reinstall printer drivers
3. Test the printer in DYMO Connect directly
4. Try a different USB port

### Labels Not Printing

**Problem**: Confirmation succeeds but no label prints

**Solutions**:
1. Check label supply in the printer
2. Verify label size is correct (30252 recommended)
3. Test print from DYMO Connect software directly
4. Check printer queue for errors

### Browser Certificate Issues

**Problem**: Browser blocks connection to DYMO service

**Solutions**:

**Chrome**:
1. Navigate to `chrome://flags/#allow-insecure-localhost`
2. Enable "Allow invalid certificates for resources loaded from localhost"
3. Restart Chrome

**Firefox**:
1. Navigate to `https://localhost:41951/DYMO/DLS/Printing/Check`
2. Click "Advanced" → "Accept the Risk and Continue"

**Safari**:
1. Go to `https://localhost:41951/DYMO/DLS/Printing/Check`
2. Click "Show Details" → "visit this website"

## Label Format

The printed label includes:

```
MEDICATION CONFIRMED
--------------------
Patient: [First Name] [Last Name]
ID: [Patient ID]
NDC: [NDC Code]
Medication: [Medication Name]
Date: [MM/DD/YYYY]
```

## Support

### DYMO Technical Support
- Website: https://www.dymo.com/support
- Phone: Check DYMO website for regional support numbers

### PharmDispense Support
For issues specific to PharmDispense integration:
1. Verify DYMO Connect is working independently
2. Check browser console for errors (F12 → Console)
3. Contact your system administrator

## Advanced Configuration

### Custom Label Templates

The label design is defined in `client/src/services/dymo-print.service.ts`. To customize:

1. Modify the `createLabelXml()` method
2. Adjust font sizes, layout, or add additional fields
3. Test thoroughly with actual label printing

### Multiple Printers

If you have multiple DYMO printers:

1. The system auto-selects the first available LabelWriter
2. You can modify the printer selection logic in `useDymoPrint.ts`
3. Consider adding a printer selection dropdown in the UI

## Appendix: Supported Label Sizes

The default label format (30252 Address Label) dimensions:
- Width: 1-1/8" (28.5mm)
- Length: 3-1/2" (89mm)
- Format: Die-cut, landscape orientation

Other compatible sizes can be used by modifying the XML template.

---

**Last Updated**: October 2025  
**Version**: 1.0
