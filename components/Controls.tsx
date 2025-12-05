import React, { useRef } from 'react';
import { Settings, Upload, FileText, Type, Grid, Download, Sparkles, AlertCircle, PlusCircle, RotateCw } from 'lucide-react';
import { HeaderConfig, QRConfig, SheetConfig } from '../types';

interface ControlsProps {
  strings: string[];
  setStrings: (val: string[]) => void;
  headerConfig: HeaderConfig;
  setHeaderConfig: (val: HeaderConfig | ((prev: HeaderConfig) => HeaderConfig)) => void;
  qrConfig: QRConfig;
  setQrConfig: (val: QRConfig | ((prev: QRConfig) => QRConfig)) => void;
  sheetConfig: SheetConfig;
  onDownload: () => void;
  onGenerateAI: (topic: string) => void;
  isGeneratingAI: boolean;
  onOpenSetup?: () => void;
}

export const Controls: React.FC<ControlsProps> = ({
  strings,
  setStrings,
  headerConfig,
  setHeaderConfig,
  qrConfig,
  setQrConfig,
  onDownload,
  onGenerateAI,
  isGeneratingAI,
  onOpenSetup
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setHeaderConfig(prev => ({ ...prev, logoUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleStringsChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setStrings(e.target.value.split('\n').filter(s => s.trim().length > 0));
  };

  const handleRegenerate = () => {
    // Regenerate using the "Batch Codes" logic (27 chars, 6-6-6-6)
    onGenerateAI("Batch Codes");
  };

  return (
    <div className="w-full lg:w-96 bg-white border-r border-gray-200 h-screen overflow-y-auto flex flex-col shadow-xl z-20">
      <div className="p-6 bg-indigo-600 text-white sticky top-0 z-10">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Settings className="w-6 h-6" /> QRBatch A3
        </h1>
        <p className="text-indigo-100 text-sm mt-1">A3 Studio & Batch Generator</p>
      </div>
      
      {/* Quick Action to reopen Wizard */}
      {onOpenSetup && (
        <div className="px-6 pt-6">
           <button 
             onClick={onOpenSetup}
             className="w-full flex items-center justify-center gap-2 bg-indigo-50 text-indigo-700 py-2.5 rounded-lg border border-indigo-100 hover:bg-indigo-100 font-medium transition-colors"
           >
             <PlusCircle className="w-4 h-4" /> Start New Batch
           </button>
        </div>
      )}

      <div className="p-6 space-y-8 flex-1">
        
        {/* Data Input Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wider flex items-center gap-2">
              <FileText className="w-4 h-4" /> Data Source
            </h2>
            <div className="flex items-center gap-1">
              <button
                 onClick={handleRegenerate}
                 disabled={isGeneratingAI || strings.length === 0}
                 title="Regenerate current batch"
                 className="p-1 hover:bg-gray-100 rounded text-gray-600 disabled:opacity-30"
              >
                <RotateCw className={`w-4 h-4 ${isGeneratingAI ? 'animate-spin' : ''}`} />
              </button>
              <button
                onClick={() => {
                  // Prompt is blocked, so we default to standard batch codes
                  onGenerateAI("Batch Codes");
                }}
                disabled={isGeneratingAI}
                className="text-xs flex items-center gap-1 bg-indigo-50 text-indigo-700 px-2 py-1 rounded hover:bg-indigo-100 transition-colors disabled:opacity-50"
              >
                <Sparkles className="w-3 h-3" />
                {isGeneratingAI ? 'Thinking...' : 'AI Generate'}
              </button>
            </div>
          </div>
          <textarea
            className="w-full h-32 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-sm font-mono bg-white text-gray-900 placeholder-gray-400"
            placeholder="Enter one string per line..."
            value={strings.join('\n')}
            onChange={handleStringsChange}
          />
          <div className="text-xs text-gray-500 flex justify-between">
            <span>{strings.length} items</span>
            <span>Input list of strings</span>
          </div>
        </section>

        {/* Header Configuration */}
        <section className="space-y-4 border-t pt-6 border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wider flex items-center gap-2">
            <Type className="w-4 h-4" /> Header Info
          </h2>
          
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Project Title</label>
            <input
              type="text"
              value={headerConfig.title}
              onChange={(e) => setHeaderConfig(prev => ({ ...prev, title: e.target.value }))}
              className="w-full p-2 border border-gray-300 rounded-md text-sm focus:ring-indigo-500 focus:border-indigo-500 bg-white text-gray-900 placeholder-gray-400"
              placeholder="e.g., Warehouse Zone A"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Logo Image</label>
            <div className="flex items-center gap-3">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <Upload className="w-4 h-4" /> Upload Logo
              </button>
              {headerConfig.logoUrl && (
                <div className="relative group">
                  <img src={headerConfig.logoUrl} alt="Logo" className="h-8 w-8 object-contain rounded border border-gray-200" />
                  <button 
                    onClick={() => setHeaderConfig(prev => ({ ...prev, logoUrl: null }))}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-[10px] opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    ×
                  </button>
                </div>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleLogoUpload}
            />
          </div>
        </section>

        {/* QR & Layout Configuration */}
        <section className="space-y-4 border-t pt-6 border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wider flex items-center gap-2">
            <Grid className="w-4 h-4" /> Dimensions & Layout
          </h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">QR Size (mm)</label>
              <input
                type="number"
                min="10"
                max="200"
                value={qrConfig.sizeMm}
                onChange={(e) => setQrConfig(prev => ({ ...prev, sizeMm: Number(e.target.value) }))}
                className="w-full p-2 border border-gray-300 rounded-md text-sm bg-white text-gray-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Gap (mm)</label>
              <input
                type="number"
                min="0"
                max="50"
                value={qrConfig.gapMm}
                onChange={(e) => setQrConfig(prev => ({ ...prev, gapMm: Number(e.target.value) }))}
                className="w-full p-2 border border-gray-300 rounded-md text-sm bg-white text-gray-900"
              />
            </div>
          </div>
          
          <div className="flex items-start gap-2 bg-amber-50 p-2 rounded text-xs text-amber-800 border border-amber-200">
             <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
             <p>Requested 750mm size exceeds A3 dimensions. Defaulted to standard 75mm.</p>
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={qrConfig.showCuttingMarks}
                onChange={(e) => setQrConfig(prev => ({ ...prev, showCuttingMarks: e.target.checked }))}
                className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
              />
              Show Cutting Marks
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={qrConfig.showTextLabel}
                onChange={(e) => setQrConfig(prev => ({ ...prev, showTextLabel: e.target.checked }))}
                className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
              />
              Show Text Label
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
              <input
                type="checkbox"
                checked={qrConfig.showRoundedOutline}
                onChange={(e) => setQrConfig(prev => ({ ...prev, showRoundedOutline: e.target.checked }))}
                className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
              />
              Show Rounded Outline
            </label>
          </div>
        </section>

      </div>

      <div className="p-6 border-t border-gray-200 bg-gray-50 sticky bottom-0">
        <button
          onClick={onDownload}
          className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white py-3 px-4 rounded-lg font-medium shadow-md transition-all active:scale-95"
        >
          <Download className="w-5 h-5" /> Download HD Image
        </button>
      </div>
    </div>
  );
};