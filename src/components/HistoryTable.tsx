import React, { useState } from 'react';
import { InvoiceExtraction } from '../types';
import { copyToClipboard, formatBatchTSV } from '../utils/exportUtils';
import { User } from 'firebase/auth';
import {
  Search,
  Filter,
  Copy,
  Check,
  FileSpreadsheet,
  Trash2,
  Eye,
  AlertTriangle,
  CheckCircle2,
  UploadCloud
} from 'lucide-react';

interface HistoryTableProps {
  extractions: InvoiceExtraction[];
  onSelectExtraction: (ext: InvoiceExtraction) => void;
  onClearHistory: () => void;
  currentUser: User | null;
  onUploadToSheet?: (ext: InvoiceExtraction) => void;
}

export const HistoryTable: React.FC<HistoryTableProps> = ({
  extractions,
  onSelectExtraction,
  onClearHistory,
  currentUser,
  onUploadToSheet,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'flagged' | 'ready'>('all');
  const [copiedBatch, setCopiedBatch] = useState(false);

  const filtered = extractions.filter((item) => {
    const matchesSearch =
      (item.supplierName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.invoiceNo || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.sourceFileName || '').toLowerCase().includes(searchTerm.toLowerCase());

    if (filterType === 'flagged') return matchesSearch && item.needsHumanReview;
    if (filterType === 'ready') return matchesSearch && !item.needsHumanReview;
    return matchesSearch;
  });

  const handleCopyBatch = async () => {
    const tsv = formatBatchTSV(filtered);
    const success = await copyToClipboard(tsv);
    if (success) {
      setCopiedBatch(true);
      setTimeout(() => setCopiedBatch(false), 2500);
    }
  };

  if (extractions.length === 0) {
    return null;
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm mb-8 overflow-hidden">
      
      {/* Header & Controls */}
      <div className="bg-slate-900 text-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="font-bold text-sm sm:text-base flex items-center space-x-2">
            <FileSpreadsheet className="w-4 h-4 text-amber-400" />
            <span>Extraction Audit Log ({extractions.length})</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Historical invoice extractions for Boon Huat Hardware AP workflow
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleCopyBatch}
            disabled={filtered.length === 0}
            className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded transition-colors flex items-center space-x-1 disabled:opacity-50"
          >
            {copiedBatch ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedBatch ? 'Batch Copied!' : 'Copy Batch TSV for Sheet'}</span>
          </button>

          {extractions.length > 0 && (
            <button
              onClick={onClearHistory}
              className="p-1.5 text-slate-400 hover:text-rose-300 hover:bg-slate-800 rounded transition-colors text-xs"
              title="Clear log"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="p-3 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search supplier name, invoice no, or file name..."
            className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-300 rounded focus:ring-1 focus:ring-amber-500 outline-none text-xs"
          />
        </div>

        <div className="flex items-center space-x-1 shrink-0">
          <Filter className="w-3.5 h-3.5 text-slate-500 mr-1" />
          <button
            onClick={() => setFilterType('all')}
            className={`px-2.5 py-1 rounded font-medium transition-colors ${
              filterType === 'all'
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
            }`}
          >
            All ({extractions.length})
          </button>
          <button
            onClick={() => setFilterType('flagged')}
            className={`px-2.5 py-1 rounded font-medium transition-colors ${
              filterType === 'flagged'
                ? 'bg-amber-600 text-white'
                : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
            }`}
          >
            Needs Review ({extractions.filter((e) => e.needsHumanReview).length})
          </button>
          <button
            onClick={() => setFilterType('ready')}
            className={`px-2.5 py-1 rounded font-medium transition-colors ${
              filterType === 'ready'
                ? 'bg-emerald-700 text-white'
                : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
            }`}
          >
            Verified ({extractions.filter((e) => !e.needsHumanReview).length})
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200 text-[11px]">
              <th className="p-2.5 border-r border-slate-200">Invoice No</th>
              <th className="p-2.5 border-r border-slate-200">PO Reference</th>
              <th className="p-2.5 border-r border-slate-200">Date</th>
              <th className="p-2.5 border-r border-slate-200">Due Date</th>
              <th className="p-2.5 border-r border-slate-200">Supplier Name</th>
              <th className="p-2.5 border-r border-slate-200 text-right">Total (SGD)</th>
              <th className="p-2.5 border-r border-slate-200">Sheet Sync</th>
              <th className="p-2.5 border-r border-slate-200">Status</th>
              <th className="p-2.5 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 bg-white">
            {filtered.length > 0 ? (
              filtered.map((ext) => (
                <tr key={ext.id} className="hover:bg-amber-50/40 transition-colors">
                  <td className="p-2.5 border-r border-slate-200 font-bold text-slate-900 font-mono">
                    {ext.invoiceNo || 'N/A'}
                  </td>
                  <td className="p-2.5 border-r border-slate-200 font-semibold text-indigo-950 font-mono">
                    {ext.poReference || 'N/A'}
                  </td>
                  <td className="p-2.5 border-r border-slate-200 font-mono text-slate-600">
                    {ext.invoiceDate || 'N/A'}
                  </td>
                  <td className={`p-2.5 border-r border-slate-200 font-mono ${
                    ext.dueDate === 'N/A' ? 'text-amber-800 font-bold bg-amber-50' : 'text-slate-600'
                  }`}>
                    {ext.dueDate || 'N/A'}
                  </td>
                  <td className="p-2.5 border-r border-slate-200 font-semibold text-slate-800">
                    {ext.supplierName || 'N/A'}
                  </td>
                  <td className="p-2.5 border-r border-slate-200 text-right font-mono font-bold text-emerald-800">
                    SGD {typeof ext.totalAmountSGD === 'number' ? ext.totalAmountSGD.toFixed(2) : ext.totalAmountSGD}
                  </td>
                  <td className="p-2.5 border-r border-slate-200">
                    {ext.uploadedToSheet ? (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        Uploaded
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-600">
                        Pending
                      </span>
                    )}
                  </td>
                  <td className="p-2.5 border-r border-slate-200">
                    {ext.needsHumanReview ? (
                      <span className="inline-flex items-center text-amber-800 font-medium text-[11px]">
                        <AlertTriangle className="w-3 h-3 mr-1 text-amber-600 shrink-0" />
                        Needs Review
                      </span>
                    ) : (
                      <span className="inline-flex items-center text-emerald-700 font-medium text-[11px]">
                        <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600 shrink-0" />
                        Verified
                      </span>
                    )}
                  </td>
                  <td className="p-2.5 text-center space-x-1">
                    <button
                      onClick={() => onSelectExtraction(ext)}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium rounded transition-colors text-[11px] inline-flex items-center space-x-1"
                    >
                      <Eye className="w-3 h-3" />
                      <span>View</span>
                    </button>

                    {!ext.uploadedToSheet && onUploadToSheet && (
                      <button
                        onClick={() => onUploadToSheet(ext)}
                        className="px-2 py-1 bg-emerald-700 hover:bg-emerald-800 text-white font-medium rounded transition-colors text-[11px] inline-flex items-center space-x-1"
                        title="Upload row directly to Google Sheet"
                      >
                        <UploadCloud className="w-3 h-3" />
                        <span>Upload</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} className="p-6 text-center text-slate-500 italic">
                  No invoice extractions match your search/filter criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
