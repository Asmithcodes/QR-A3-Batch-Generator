export interface QRConfig {
  sizeMm: number; // Size of the QR code in mm
  gapMm: number;  // Gap between items in mm
  showCuttingMarks: boolean;
  showTextLabel: boolean; // Show the string value below QR
  showRoundedOutline: boolean; // Show a rounded border around the content
}

export interface HeaderConfig {
  title: string;
  logoUrl: string | null;
  logoHeightMm: number;
}

export interface SheetConfig {
  paddingMm: number;
  format: 'A3';
  orientation: 'portrait' | 'landscape';
}

export interface AIState {
  isGenerating: boolean;
  error: string | null;
}