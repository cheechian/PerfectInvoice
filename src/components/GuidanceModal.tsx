import React from 'react';
import { X, ShieldCheck, FileSpreadsheet, CheckCircle2, UserCheck, AlertTriangle } from 'lucide-react';

interface GuidanceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GuidanceModal: React.FC<GuidanceModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
      <div className="bg-white border border-slate-200 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="bg-slate-900 text-white p-4 sm:p-5 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-base">PerfectInvoice AI Principles &amp; Guidance</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 space-y-5 text-xs text-slate-700 leading-relaxed">
          
          <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-lg text-amber-950">
            <h4 className="font-bold text-sm text-amber-900 mb-1 flex items-center">
              <UserCheck className="w-4 h-4 mr-1.5 text-amber-700" />
              Tailored for Boon Huat Hardware &amp; Supplies Pte Ltd
            </h4>
            <p className="text-slate-700">
              This assistant is built specifically for Madam Lim and Mr Boon to eliminate tedious manual invoice entry, eliminate human keying errors, and free up valuable time for supplier relationship management.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-slate-900 text-sm mb-2 uppercase tracking-wide">
              Core Responsible AI Principles:
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <strong className="block font-semibold text-slate-900 mb-1">1. Strictly Grounded Extraction</strong>
                Every number, date, and detail is strictly read from visible text in the uploaded document. Nothing is created or assumed.
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <strong className="block font-semibold text-slate-900 mb-1">2. Zero Supplier Bias</strong>
                Identical extraction rules apply to all vendors &mdash; whether long-term partners (like Tan Brothers) or newer suppliers (like NKHS).
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <strong className="block font-semibold text-slate-900 mb-1">3. Simple Plain English</strong>
                All explanations and review flags are written in plain, simple English without technical jargon for easy understanding.
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <strong className="block font-semibold text-slate-900 mb-1">4. Human-in-the-Loop Control</strong>
                AI serves purely as a support assistant. Final verdict and approval always rest with Madam Lim before payment processing.
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-slate-900 text-sm mb-2 uppercase tracking-wide">
              Extraction &amp; Due Date Rules:
            </h4>
            <ul className="list-disc list-inside space-y-1.5 text-slate-700 bg-slate-50 p-3.5 rounded-lg border border-slate-200">
              <li>
                <strong>Document Type:</strong> Identifies Supplier Invoice, Goods Receipt Note, Statement, or &ldquo;Unknown&rdquo;. Unknown documents are automatically flagged for manual keying.
              </li>
              <li>
                <strong>Address Check:</strong> Verifies that document is addressed to <strong>Boon Huat Hardware &amp; Supplies Pte Ltd (Toa Payoh)</strong>.
              </li>
              <li>
                <strong>Date Standardization:</strong> Converts all dates into standard <code>YYYY-MM-DD</code> format.
              </li>
              <li>
                <strong>Due Date Logic:</strong>
                <ul className="list-circle list-inside ml-4 mt-1 space-y-0.5 text-slate-600">
                  <li>Explicit due date printed &rarr; extracted directly.</li>
                  <li>Explicit payment terms (e.g. Net 30) &rarr; due date calculated based on invoice date.</li>
                  <li>Neither provided &rarr; returned as <code>N/A</code> and flagged for review. Never assumed.</li>
                </ul>
              </li>
              <li>
                <strong>Line Items &amp; Totals:</strong> Preserves exact description wording, quantities, unit prices, total payable in SGD, and bank/remittance instructions.
              </li>
            </ul>
          </div>

          <div className="bg-emerald-50 border border-emerald-300 p-4 rounded-lg text-emerald-950">
            <h4 className="font-bold text-emerald-900 text-xs mb-1 flex items-center">
              <FileSpreadsheet className="w-4 h-4 mr-1.5 text-emerald-600" />
              Target Google Sheet Integration:
            </h4>
            <p className="text-emerald-900 text-xs font-medium">
              Data is formatted for instant single-click copy into row in Google Sheet:
            </p>
            <a
              href="https://docs.google.com/spreadsheets/d/1nhFLSlPBOF76K9swUPJtBV4GeO3sVZPY7G4v7N9OO2w/edit?gid=402516533#gid=402516533"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-mono font-bold text-emerald-800 underline break-all mt-1 block hover:text-emerald-950"
            >
              01_Invoice_Extractions Sheet
            </a>
          </div>

          <div className="pt-2 border-t border-slate-200 text-right">
            <button
              onClick={onClose}
              className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-lg transition-colors"
            >
              Understand &amp; Close
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
