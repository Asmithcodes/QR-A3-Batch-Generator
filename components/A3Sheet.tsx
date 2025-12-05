import React, { forwardRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { HeaderConfig, QRConfig, SheetConfig } from '../types';

interface A3SheetProps {
  data: string[];
  headerConfig: HeaderConfig;
  qrConfig: QRConfig;
  sheetConfig: SheetConfig;
  pageIndex: number;
}

// A3 dimensions in mm
const A3_WIDTH_MM = 297;
const A3_HEIGHT_MM = 420;

// Internal Element Dimensions
const LOGO_HEIGHT_MM = 12;
const TITLE_HEIGHT_MM = 6;
const LABEL_HEIGHT_MM = 5;
const INTERNAL_PADDING_MM = 3; // Padding inside the rounded border
const OFFSET_MM = 1; // Spacing between cutting marks and rounded border (at 0 gap)

// Helper to calculate CONTENT dimensions (Fixed size of the QR + Text + Header block)
const getContentDimensions = (qrConfig: QRConfig, headerConfig: HeaderConfig) => {
  const hasLogo = !!headerConfig.logoUrl;
  const hasTitle = !!headerConfig.title;
  const hasLabel = qrConfig.showTextLabel;

  let height = qrConfig.sizeMm;
  
  // Header logic: Side-by-side means max height of logo vs title
  let headerHeight = 0;
  if (hasLogo || hasTitle) {
      headerHeight = Math.max(hasLogo ? LOGO_HEIGHT_MM : 0, hasTitle ? TITLE_HEIGHT_MM : 0);
  }
  height += headerHeight;
  
  if (hasLabel) height += LABEL_HEIGHT_MM;
  
  // Add internal padding inside the border
  height += (INTERNAL_PADDING_MM * 2);

  return {
    width: qrConfig.sizeMm + (INTERNAL_PADDING_MM * 2), 
    height: height
  };
};

// Calculate total CELL dimensions (including Offset and Gap)
// This cell size dictates the grid pitch.
const getCellDimensions = (qrConfig: QRConfig, headerConfig: HeaderConfig) => {
  const content = getContentDimensions(qrConfig, headerConfig);
  
  // The cell includes the content, the 1mm offset on each side, AND the user-defined gap.
  // This effectively treats "gap" as extra padding between the cut line and the content.
  const cellWidth = content.width + (OFFSET_MM * 2) + qrConfig.gapMm;
  const cellHeight = content.height + (OFFSET_MM * 2) + qrConfig.gapMm;
  
  return { width: cellWidth, height: cellHeight };
};

// Export helper to calculate items per page
export const calculateItemsPerPage = (
  qrConfig: QRConfig,
  headerConfig: HeaderConfig,
  sheetConfig: SheetConfig
): number => {
  const availableWidth = A3_WIDTH_MM - (sheetConfig.paddingMm * 2);
  const availableHeight = A3_HEIGHT_MM - (sheetConfig.paddingMm * 2);

  // We use the full cell dimensions. The grid gap is effectively 0 because the "gap" is inside the cell.
  const { width: cellWidth, height: cellHeight } = getCellDimensions(qrConfig, headerConfig);

  const cols = Math.floor(availableWidth / cellWidth);
  const rows = Math.floor(availableHeight / cellHeight);
  
  return Math.max(1, cols * rows);
};

export const A3Sheet = forwardRef<HTMLDivElement, A3SheetProps>(({
  data,
  headerConfig,
  qrConfig,
  sheetConfig,
  pageIndex
}, ref) => {
  
  // Calculate grid capacity
  const availableWidth = A3_WIDTH_MM - (sheetConfig.paddingMm * 2);
  // const availableHeight = A3_HEIGHT_MM - (sheetConfig.paddingMm * 2);

  const contentDims = getContentDimensions(qrConfig, headerConfig);
  const cellDims = getCellDimensions(qrConfig, headerConfig);

  const cols = Math.floor(availableWidth / cellDims.width);
  
  const itemsPerPage = calculateItemsPerPage(qrConfig, headerConfig, sheetConfig);
  
  const pageData = data.slice(pageIndex * itemsPerPage, (pageIndex + 1) * itemsPerPage);

  // Calculate header height for rendering
  const headerRenderHeight = Math.max(
    headerConfig.logoUrl ? LOGO_HEIGHT_MM : 0, 
    headerConfig.title ? TITLE_HEIGHT_MM : 0
  );

  return (
    <div className="flex flex-col items-center justify-center py-8">
      <div 
        ref={ref}
        className="printable-sheet bg-white shadow-2xl relative overflow-hidden text-black"
        style={{
          width: `${A3_WIDTH_MM}mm`,
          height: `${A3_HEIGHT_MM}mm`,
          padding: `${sheetConfig.paddingMm}mm`,
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {/* Grid Content */}
        <div 
          className="flex-1 content-start"
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${cols}, ${cellDims.width}mm)`,
            gridAutoRows: `${cellDims.height}mm`,
            gap: '0mm', // Gap is handled inside the cell as padding
            justifyContent: 'center', 
            alignContent: 'start',
          }}
        >
          {pageData.map((str, idx) => (
            <div 
              key={`${pageIndex}-${idx}`} 
              className="relative flex items-center justify-center"
              style={{ 
                 width: `${cellDims.width}mm`, 
                 height: `${cellDims.height}mm`,
              }}
            >
              {/* Cutting Marks - Positioned at the corners of the CELL to form the Grid */}
              {qrConfig.showCuttingMarks && (
                <>
                  <div className="absolute top-0 left-0 w-2 h-2 border-l-2 border-t-2 border-black z-10"></div>
                  <div className="absolute top-0 right-0 w-2 h-2 border-r-2 border-t-2 border-black z-10"></div>
                  <div className="absolute bottom-0 left-0 w-2 h-2 border-l-2 border-b-2 border-black z-10"></div>
                  <div className="absolute bottom-0 right-0 w-2 h-2 border-r-2 border-b-2 border-black z-10"></div>
                </>
              )}

              {/* Content Container (The visual QR card) */}
              {/* This is centered in the cell. The "gap" creates distance between this and the cut marks. */}
              <div 
                className={`flex flex-col items-center justify-center ${qrConfig.showRoundedOutline ? 'border-2 border-black rounded-lg' : ''}`}
                style={{
                  width: `${contentDims.width}mm`,
                  height: `${contentDims.height}mm`,
                  padding: `${INTERNAL_PADDING_MM}mm`,
                  gap: '2px'
                }}
              >
                
                {/* Header Row: Logo (Left) and Title (Right) */}
                {(headerConfig.logoUrl || headerConfig.title) && (
                  <div 
                    style={{ 
                      width: '100%',
                      height: `${headerRenderHeight}mm`,
                      display: 'flex', 
                      flexDirection: 'row', 
                      justifyContent: 'space-between', 
                      alignItems: 'center',
                      paddingLeft: '1px', 
                      paddingRight: '1px'
                    }}
                  >
                     {/* Logo Left */}
                     <div style={{ height: '100%', display: 'flex', alignItems: 'center' }}>
                        {headerConfig.logoUrl && (
                          <img 
                            src={headerConfig.logoUrl} 
                            alt="Logo" 
                            style={{ maxHeight: '100%', maxWidth: 'auto', objectFit: 'contain' }} 
                          />
                        )}
                     </div>

                     {/* Title Right */}
                     <div style={{ height: '100%', display: 'flex', alignItems: 'center' }}>
                        {headerConfig.title && (
                           <div 
                              className="font-bold text-black uppercase text-right leading-none"
                              style={{ fontSize: '3mm', whiteSpace: 'nowrap' }}
                           >
                             {headerConfig.title}
                           </div>
                        )}
                     </div>
                  </div>
                )}

                {/* QR Code */}
                <div style={{ width: `${qrConfig.sizeMm}mm`, height: `${qrConfig.sizeMm}mm` }}>
                  <QRCodeSVG 
                    value={str} 
                    size={undefined}
                    style={{ width: '100%', height: '100%' }}
                    level="M"
                    fgColor="#000000"
                    bgColor="#FFFFFF"
                  />
                </div>

                {/* GUID Text Label */}
                {qrConfig.showTextLabel && (
                  <div 
                     className="font-mono text-center truncate w-full text-black font-bold leading-none flex items-center justify-center"
                     style={{ 
                       height: `${LABEL_HEIGHT_MM}mm`,
                       fontSize: '2.5mm' 
                     }}
                  >
                    {str}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});

// Helper function to calculate total pages
export const calculateTotalPages = (
  totalItems: number,
  qrConfig: QRConfig,
  headerConfig: HeaderConfig,
  sheetConfig: SheetConfig
): number => {
  const itemsPerPage = calculateItemsPerPage(qrConfig, headerConfig, sheetConfig);
  return Math.ceil(totalItems / itemsPerPage);
};