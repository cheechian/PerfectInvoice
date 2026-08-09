import React, { useState, useRef } from 'react';
import { Upload, FileText, File, X, Sparkles, Loader2, ArrowRight } from 'lucide-react';

interface UploadSectionProps {
  onExtractFile: (file: File) => void;
  onExtractText: (text: string, title?: string) => void;
  isLoading: boolean;
}

export const UploadSection: React.FC<UploadSectionProps> = ({
  onExtractFile,
  onExtractText,
  isLoading,
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [activeTab, setActiveTab] = useState<'upload' | 'text'>('upload');
  const [rawText, setRawText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setSelectedFile(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleProcessFile = () => {
    if (selectedFile) {
      onExtractFile(selectedFile);
    }
  };

  const handleProcessText = () => {
    if (rawText.trim()) {
      onExtractText(rawText.trim(), 'Pasted Supplier Text');
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm mb-6 overflow-hidden">
      
      {/* Tab Switcher */}
      <div className="border-b border-slate-200 bg-slate-50/80 px-4 sm:px-6 pt-3 flex items-center justify-between">
        <div className="flex space-x-1">
          <button
            onClick={() => setActiveTab('upload')}
            className={`px-4 py-2.5 text-xs font-semibold rounded-t-lg transition-colors flex items-center space-x-1.5 ${
              activeTab === 'upload'
                ? 'bg-white text-slate-900 border-t-2 border-amber-500 border-x border-slate-200 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Upload className="w-3.5 h-3.5 text-amber-600" />
            <span>Upload Document (PDF, Image, Scan)</span>
          </button>
          
          <button
            onClick={() => setActiveTab('text')}
            className={`px-4 py-2.5 text-xs font-semibold rounded-t-lg transition-colors flex items-center space-x-1.5 ${
              activeTab === 'text'
                ? 'bg-white text-slate-900 border-t-2 border-amber-500 border-x border-slate-200 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-amber-600" />
            <span>Paste Raw Invoice Text</span>
          </button>
        </div>

        <span className="text-[11px] text-slate-500 hidden md:inline">
          Grounding extraction strictly in visible content
        </span>
      </div>

      <div className="p-4 sm:p-6">
        {activeTab === 'upload' ? (
          <div>
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-6 sm:p-8 text-center cursor-pointer transition-all ${
                dragActive
                  ? 'border-amber-500 bg-amber-50/50 scale-[0.99]'
                  : 'border-slate-300 hover:border-amber-400 hover:bg-slate-50/80'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.webp,.txt"
                onChange={handleFileChange}
                className="hidden"
              />

              <div className="mx-auto w-12 h-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mb-3">
                <Upload className="w-6 h-6" />
              </div>

              <h4 className="text-sm font-semibold text-slate-800">
                Drop Accounts Payable Document Here, or <span className="text-amber-600 underline">Browse</span>
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                Supports PDF, PNG, JPEG, scanned document files up to 20MB
              </p>
            </div>

            {selectedFile && (
              <div className="mt-4 bg-slate-50 border border-slate-200 rounded-lg p-3 flex items-center justify-between">
                <div className="flex items-center space-x-3 overflow-hidden">
                  <div className="p-2 bg-amber-100 rounded text-amber-800">
                    <File className="w-4 h-4" />
                  </div>
                  <div className="truncate">
                    <p className="text-xs font-semibold text-slate-800 truncate">
                      {selectedFile.name}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {(selectedFile.size / 1024).toFixed(1)} KB &bull; {selectedFile.type || 'Document'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setSelectedFile(null)}
                    disabled={isLoading}
                    className="p-1.5 text-slate-400 hover:text-slate-600 rounded hover:bg-slate-200 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  <button
                    onClick={handleProcessFile}
                    disabled={isLoading}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-lg shadow-sm transition-all flex items-center space-x-1.5 disabled:opacity-50"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Extracting Data...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Run PerfectInvoice AI</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div>
            <textarea
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder="Paste raw invoice text or email body from supplier here..."
              rows={6}
              className="w-full text-xs font-mono p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
            />
            <div className="mt-3 flex justify-end">
              <button
                onClick={handleProcessText}
                disabled={isLoading || !rawText.trim()}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-lg shadow-sm transition-all flex items-center space-x-1.5 disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Analyzing Text...</span>
                  </>
                ) : (
                  <>
                    <ArrowRight className="w-3.5 h-3.5" />
                    <span>Extract Data from Text</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
