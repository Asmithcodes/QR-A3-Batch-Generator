import React, { useState, useRef, useEffect } from 'react';
import { Upload, X, FileText, Type, Sparkles, ArrowRight, LayoutGrid } from 'lucide-react';
import { HeaderConfig, QRConfig, SheetConfig } from '../types';
import { calculateTotalPages } from './A3Sheet';

interface DataEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  strings: string[];
  setStrings: (val: string[]) => void;
  headerConfig: HeaderConfig;
  setHeaderConfig: (val: HeaderConfig | ((prev: HeaderConfig) => HeaderConfig)) => void;
  onGenerateAI: (topic: string, count: number) => Promise<void>;
  isGeneratingAI: boolean;
  qrConfig: QRConfig;
  sheetConfig: SheetConfig;
}

export const DataEntryModal: React.FC<DataEntryModalProps> = ({
  isOpen,
  onClose,
  strings,
  setStrings,
  headerConfig,
  setHeaderConfig,
  onGenerateAI,
  isGeneratingAI,
  qrConfig,
  sheetConfig
}) => {
  const [localStrings, setLocalStrings] = useState(strings.join('\n'));
  const [localTitle, setLocalTitle] = useState(headerConfig.title);
  const [quantity, setQuantity] = useState<number>(24);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync local state when props change
  useEffect(() => {
    setLocalStrings(strings.join('\n'));
  }, [strings]);

  useEffect(() => {
    setLocalTitle(headerConfig.title);
  }, [headerConfig.title]);

  if (!isOpen) return null;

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

  const handleSave = () => {
    const newStrings = localStrings.split('\n').filter(s => s.trim().length > 0);
    setStrings(newStrings);
    setHeaderConfig(prev => ({ ...prev, title: localTitle }));
    onClose();
  };

  const handleAIRequest = () => {
     // Directly generate Batch Codes without prompting the user, as prompt() is sandboxed.
     // This satisfies the request to immediately generate GUIDs based on the input quantity.
     onGenerateAI("Batch Codes", quantity);
  };

  // Calculate capacity info
  const totalItems = localStrings.split('\n').filter(s => s.trim().length > 0).length;
  // Use a temporary totalPages calculation
  // We need to know items per page. 
  // calculateTotalPages returns ceil(total / itemsPerPage). 
  // If we pass 1 item, we can deduce itemsPerPage roughly or just expose it from A3Sheet if we refactor.
  // For now, let's just calculate total pages based on current count.
  const estimatedPages = calculateTotalPages(Math.max(1, totalItems), qrConfig, headerConfig, sheetConfig);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="p-6 bg-indigo-600 text-white flex justify-between items-center shrink-0">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <LayoutGrid className="w-6 h-6" /> Start New Batch
            </h2>
            <p className="text-indigo-100 text-sm mt-1">Configure your QR codes and sheet layout</p>
          </div>
          <button onClick={onClose} className="text-indigo-100 hover:text-white transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-8 flex-1">
          
          {/* Section 1: Data Input */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-900 uppercase tracking-wide">
                <FileText className="w-4 h-4 text-indigo-600" /> 1. Input Strings
              </label>
            </div>
            
            {/* AI Control Row */}
            <div className="flex items-center gap-4 bg-indigo-50 p-3 rounded-lg border border-indigo-100">
                <div className="flex-1">
                   <label className="block text-xs font-medium text-indigo-900 mb-1">Quantity Required</label>
                   <input 
                      type="number" 
                      min="1" 
                      max="500"
                      value={quantity}
                      onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                      className="w-full p-2 border border-indigo-200 rounded text-sm focus:ring-indigo-500 text-gray-900 bg-white"
                   />
                </div>
                <div className="flex items-end">
                  <button
                    onClick={handleAIRequest}
                    disabled={isGeneratingAI}
                    className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 text-sm font-medium h-[38px]"
                  >
                    <Sparkles className="w-4 h-4" />
                    {isGeneratingAI ? 'Generating...' : 'Auto-Generate with AI'}
                  </button>
                </div>
            </div>

            <div className="relative">
              <textarea
                value={localStrings}
                onChange={(e) => setLocalStrings(e.target.value)}
                placeholder="Enter strings here, one per line..."
                className="w-full h-40 p-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-mono text-sm resize-none transition-all text-gray-900 placeholder-gray-400"
              />
              <div className="absolute bottom-3 right-3 text-xs text-gray-500 font-medium bg-white px-2 py-1 rounded shadow-sm border border-gray-100">
                {totalItems} Items • ~{estimatedPages} Sheets
              </div>
            </div>
          </div>

          <div className="h-px bg-gray-100 w-full" />

          {/* Section 2: Header Info */}
          <div className="space-y-4">
             <label className="flex items-center gap-2 text-sm font-semibold text-gray-900 uppercase tracking-wide">
                <Type className="w-4 h-4 text-indigo-600" /> 2. Header Configuration
             </label>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Project Title</label>
                  <input
                    type="text"
                    value={localTitle}
                    onChange={(e) => setLocalTitle(e.target.value)}
                    placeholder="e.g. Q3 Inventory Batch"
                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all text-gray-900 placeholder-gray-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Logo Image (Optional)</label>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="flex-1 flex items-center justify-center gap-2 p-2.5 bg-white border border-dashed border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50 hover:border-indigo-400 transition-all group"
                    >
                      <Upload className="w-4 h-4 group-hover:text-indigo-600" /> 
                      <span>Upload File</span>
                    </button>
                    {headerConfig.logoUrl && (
                       <div className="relative h-10 w-10 shrink-0">
                          <img src={headerConfig.logoUrl} alt="Preview" className="h-full w-full object-contain rounded border border-gray-200 bg-white" />
                          <button 
                            onClick={() => setHeaderConfig(prev => ({...prev, logoUrl: null}))}
                            className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-[10px] hover:bg-red-600 shadow-sm"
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
             </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-end gap-3 shrink-0">
          <button 
             onClick={onClose}
             className="px-5 py-2.5 text-sm font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium shadow-lg shadow-indigo-200 transition-all active:scale-95"
          >
            Generate Sheet <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};