import React, { useState } from 'react';
import { InvoiceExtraction } from '../types';
import { formatGoogleSheetsRowTSV, formatLineItemsTSV, copyToClipboard } from '../utils/exportUtils';
import { SPREADSHEET_URL } from '../lib/googleSheets';
import { User } from 'firebase/auth';
import {
  CheckCircle2,
  AlertTriangle,
  Copy,
  Check,
  ExternalLink,
  ShieldAlert,
  Building2,
  FileCheck,
  Info,
  Layers,
  Sparkles,
  UploadCloud,
  RefreshCw,
  FileSpreadsheet
} from 'lucide-react';

interface ExtractionResultsProps {
  extraction: InvoiceExtraction;
  currentUser: User | null;
  onUploadToSheet: (extraction: InvoiceExtraction) => void;
  isUploadingToSheet?: boolean;
  onSignInNeeded?: () => void;
}

export const ExtractionResults: React.FC<ExtractionResultsProps> = ({
  extraction,
  currentUser,
  onUploadToSheet,
  isUploadingToSheet = false,
  onSignInNeeded,
}) => {
  const [copiedRow, setCopiedRow] = useState(false);
  const [copiedItems, setCopiedItems] = useState(false);

  const handleCopyRow = async () => {
    const tsv = formatGoogleSheetsRowTSV(extraction);
    const success = await copyToClipboard(tsv);
    if (success) {
      setCopiedRow(true);
      setTimeout(() => setCopiedRow(false), 2500);
    }
  };

  const handleCopyLineItems = async () => {
    const tsv = formatLineItemsTSV(extraction);
    const success = await copyToClipboard(tsv);
    if (success) {
      setCopiedItems(true);
      setTimeout(() => setCopiedItems(false), 2500);
    }
  };

  const isMediumConfidence = extraction.confidence === 'Medium';
  const isUnknownDoc = extraction.documentType === 'Unknown';

  let confidenceBadge = (
    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300">
      <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
      Confidence: High
    </span>
  );

  if (isMediumConfidence) {
    confidenceBadge = (
      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-300">
        <AlertTriangle className="w-3.5 h-3.5 mr-1" />
        Confidence: Medium (Review Flags)
      </span>
    );
  } else if (extraction.confidence === 'Low') {
    confidenceBadge = (
      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-300">
        <ShieldAlert className="w-3.5 h-3.5 mr-1" />
        Confidence: Low (Needs Human Review)
      </span>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Direct Google Sheets Sync Banner */}
      <div className={`p-4 sm:p-5 rounded-xl border ${
        extraction.uploadedToSheet
          ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
          : extraction.needsHumanReview
          ? 'bg-amber-50/90 border-amber-300 text-amber-950'
          : 'bg-blue-50/90 border-blue-300 text-blue-950'
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start space-x-3">
            {extraction.uploadedToSheet ? (
              <FileSpreadsheet className="w-7 h-7 text-emerald-600 shrink-0 mt-0.5" />
            ) : extraction.needsHumanReview ? (
              <AlertTriangle className="w-7 h-7 text-amber-600 shrink-0 mt-0.5" />
            ) : (
              <UploadCloud className="w-7 h-7 text-blue-600 shrink-0 mt-0.5" />
            )}

            <div>
              <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                <h3 className="font-bold text-base">
                  {extraction.uploadedToSheet
                    ? 'Successfully Uploaded to Google Sheet'
                    : extraction.needsHumanReview
                    ? 'Flagged for Madam Lim Review (Manual Approval Needed)'
                    : 'Invoice Verified - Ready for Direct Upload'}
                </h3>
                {confidenceBadge}
              </div>

              <p className="text-xs mt-1 text-slate-700">
                Supplier: <strong className="font-semibold text-slate-900">{extraction.supplierName || 'N/A'}</strong> &bull; Sheet: <strong className="font-mono text-emerald-900">01_Invoice_Extractions</strong>
                {extraction.uploadedAt && (
                  <span> &bull; Uploaded at: <span className="font-mono">{new Date(extraction.uploadedAt).toLocaleTimeString()}</span></span>
                )}
              </p>

              {extraction.sheetUploadError && (
                <p className="text-xs mt-1.5 text-rose-700 font-semibold bg-rose-100/80 p-2 rounded border border-rose-200">
                  Google Sheet Upload Error: {extraction.sheetUploadError}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-2 shrink-0 flex-wrap">
            {extraction.uploadedToSheet ? (
              <a
                href={SPREADSHEET_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-lg shadow-sm transition-all flex items-center space-x-1.5"
              >
                <ExternalLink className="w-4 h-4 text-emerald-300" />
                <span>View Row in Google Sheet</span>
              </a>
            ) : (
              <button
                onClick={() => {
                  if (!currentUser && onSignInNeeded) {
                    onSignInNeeded();
                  } else {
                    onUploadToSheet(extraction);
                  }
                }}
                disabled={isUploadingToSheet}
                className={`px-4 py-2 rounded-lg font-bold text-xs shadow-md transition-all flex items-center space-x-2 ${
                  isUploadingToSheet
                    ? 'bg-slate-400 text-white cursor-not-allowed'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                }`}
              >
                {isUploadingToSheet ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-white" />
                    <span>Uploading to Google Sheet...</span>
                  </>
                ) : (
                  <>
                    <UploadCloud className="w-4 h-4 text-emerald-200" />
                    <span>Upload Directly to Google Sheet</span>
                  </>
                )}
              </button>
            )}

            <button
              onClick={handleCopyRow}
              className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-lg shadow-sm transition-all flex items-center space-x-1.5"
            >
              {copiedRow ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-amber-400" />}
              <span>{copiedRow ? 'Copied TSV!' : 'Copy Row'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Address & Document Type Verification Notice */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Recipient Check */}
        <div className={`p-3.5 rounded-lg border flex items-start space-x-3 text-xs ${
          extraction.isAddressedToBoonHuat
            ? 'bg-slate-50 border-slate-200 text-slate-800'
            : 'bg-rose-50 border-rose-300 text-rose-900'
        }`}>
          <Building2 className={`w-4 h-4 shrink-0 mt-0.5 ${
            extraction.isAddressedToBoonHuat ? 'text-emerald-600' : 'text-rose-600'
          }`} />
          <div>
            <strong className="block font-semibold">Recipient Verification:</strong>
            {extraction.isAddressedToBoonHuat ? (
              <span className="text-slate-700">
                Confirmed addressed to <strong>Boon Huat Hardware & Supplies Pte Ltd</strong> (Toa Payoh).
              </span>
            ) : (
              <span className="text-rose-800 font-semibold">
                WARNING: Document is addressed to &ldquo;{extraction.recipientDetails || 'Another Entity'}&rdquo; instead of Boon Huat Hardware & Supplies Pte Ltd!
              </span>
            )}
          </div>
        </div>

        {/* Document Classification */}
        <div className={`p-3.5 rounded-lg border flex items-start space-x-3 text-xs ${
          isUnknownDoc
            ? 'bg-rose-50 border-rose-300 text-rose-900'
            : 'bg-slate-50 border-slate-200 text-slate-800'
        }`}>
          <FileCheck className={`w-4 h-4 shrink-0 mt-0.5 ${
            isUnknownDoc ? 'text-rose-600' : 'text-blue-600'
          }`} />
          <div>
            <strong className="block font-semibold">Document Type:</strong>
            <span className={isUnknownDoc ? 'font-bold text-rose-700' : 'text-slate-700'}>
              {extraction.documentType}
            </span>
            {isUnknownDoc && (
              <p className="mt-0.5 text-rose-800">
                Document type could not be confidently classified. Automatically flagged for manual review.
              </p>
            )}
          </div>
        </div>

      </div>

      {/* Review Flags Box (if any) */}
      {extraction.reviewFlags && extraction.reviewFlags.length > 0 && (
        <div className="bg-amber-50/80 border border-amber-300 rounded-lg p-4 text-xs text-amber-900">
          <div className="flex items-center space-x-1.5 font-bold mb-2 text-amber-950">
            <AlertTriangle className="w-4 h-4 text-amber-700" />
            <span>Active Review Flags ({extraction.reviewFlags.length}):</span>
          </div>
          <ul className="list-disc list-inside space-y-1 pl-1">
            {extraction.reviewFlags.map((flag, idx) => (
              <li key={idx} className="font-medium">
                {flag}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 1. EXTRACTED DATA TABLE */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="bg-slate-900 text-white px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <h3 className="font-bold text-sm tracking-wide">
              EXTRACTED DATA &mdash; TARGET: &ldquo;01_Invoice_Extractions&rdquo; GOOGLE SHEET
            </h3>
          </div>
          
          <div className="flex items-center space-x-2">
            {!extraction.uploadedToSheet && (
              <button
                onClick={() => {
                  if (!currentUser && onSignInNeeded) {
                    onSignInNeeded();
                  } else {
                    onUploadToSheet(extraction);
                  }
                }}
                disabled={isUploadingToSheet}
                className="text-xs px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded transition-colors flex items-center space-x-1"
              >
                <UploadCloud className="w-3.5 h-3.5 text-emerald-200" />
                <span>Upload to Sheet</span>
              </button>
            )}
            <button
              onClick={handleCopyRow}
              className="text-xs px-3 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded transition-colors flex items-center space-x-1"
            >
              {copiedRow ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedRow ? 'Copied Row!' : 'Copy TSV'}</span>
            </button>
          </div>
        </div>

        {/* Primary Extraction Summary Table */}
        <div className="overflow-x-auto p-4">
          <p className="text-[11px] text-slate-500 mb-2">
            Standardized row mapped to Google Sheet columns:
          </p>
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-700 uppercase font-semibold border-b border-slate-300 text-[11px]">
                <th className="p-2 border-r border-slate-200">Invoice_No</th>
                <th className="p-2 border-r border-slate-200">PO_Reference</th>
                <th className="p-2 border-r border-slate-200">Invoice_Date</th>
                <th className="p-2 border-r border-slate-200">Due_Date</th>
                <th className="p-2 border-r border-slate-200">Supplier_Name</th>
                <th className="p-2 border-r border-slate-200">Total_Amount</th>
                <th className="p-2 border-r border-slate-200">Payment_Bank_Acc</th>
                <th className="p-2 border-r border-slate-200">Confidence</th>
                <th className="p-2 border-r border-slate-200">Review_Flags</th>
                <th className="p-2">Sheet Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-slate-50 font-mono text-[11px]">
              <tr>
                <td className="p-2 border-r border-slate-200 font-bold text-slate-900">{extraction.invoiceNo || 'N/A'}</td>
                <td className="p-2 border-r border-slate-200 font-semibold text-indigo-900">{extraction.poReference || 'N/A'}</td>
                <td className="p-2 border-r border-slate-200">{extraction.invoiceDate || 'N/A'}</td>
                <td className={`p-2 border-r border-slate-200 ${extraction.dueDate === 'N/A' ? 'bg-amber-100 text-amber-900 font-bold' : ''}`}>
                  {extraction.dueDate || 'N/A'}
                </td>
                <td className="p-2 border-r border-slate-200 font-semibold">{extraction.supplierName || 'N/A'}</td>
                <td className="p-2 border-r border-slate-200 font-bold text-emerald-800">
                  SGD {typeof extraction.totalAmountSGD === 'number' ? extraction.totalAmountSGD.toFixed(2) : extraction.totalAmountSGD}
                </td>
                <td className="p-2 border-r border-slate-200">{extraction.paymentBankAcc || 'N/A'}</td>
                <td className="p-2 border-r border-slate-200 font-semibold">{extraction.confidence}</td>
                <td className="p-2 border-r border-slate-200 max-w-xs truncate text-[10px]" title={extraction.reviewFlags?.join('; ') || 'None'}>
                  {extraction.reviewFlags && extraction.reviewFlags.length > 0 ? extraction.reviewFlags.join('; ') : 'None'}
                </td>
                <td className="p-2 font-sans font-semibold">
                  {extraction.uploadedToSheet ? (
                    <span className="text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded flex items-center w-fit">
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                      Uploaded
                    </span>
                  ) : (
                    <span className="text-slate-600 bg-slate-200 px-2 py-0.5 rounded">
                      Not Uploaded
                    </span>
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Detailed Line Items Table */}
        <div className="border-t border-slate-200 p-4 bg-slate-50/50">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center">
              <Layers className="w-3.5 h-3.5 mr-1.5 text-slate-600" />
              Line Items ({extraction.lineItems?.length || 0})
            </h4>

            <button
              onClick={handleCopyLineItems}
              className="text-xs px-2.5 py-1 bg-white hover:bg-slate-100 text-slate-700 font-semibold border border-slate-300 rounded transition-colors flex items-center space-x-1"
            >
              {copiedItems ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3 text-slate-500" />}
              <span>{copiedItems ? 'Copied Items!' : 'Copy Line Items TSV'}</span>
            </button>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-lg bg-white">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200">
                  <th className="p-2.5 border-r border-slate-200">Description</th>
                  <th className="p-2.5 border-r border-slate-200 w-24">Quantity</th>
                  <th className="p-2.5 border-r border-slate-200 w-32 text-right">Unit Price (SGD)</th>
                  <th className="p-2.5 w-36 text-right">Line Amount (SGD)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {extraction.lineItems && extraction.lineItems.length > 0 ? (
                  extraction.lineItems.map((item, index) => (
                    <tr key={index} className="hover:bg-amber-50/30">
                      <td className="p-2.5 border-r border-slate-200 font-medium text-slate-800">
                        {item.description}
                      </td>
                      <td className="p-2.5 border-r border-slate-200 text-slate-600">
                        {item.quantity}
                      </td>
                      <td className="p-2.5 border-r border-slate-200 text-right font-mono">
                        {item.unitPriceSGD}
                      </td>
                      <td className="p-2.5 text-right font-mono font-semibold text-slate-900">
                        {item.lineAmountSGD}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="p-4 text-center text-slate-500 italic">
                      No individual line items detected.
                    </td>
                  </tr>
                )}
              </tbody>
              <tfoot className="bg-slate-100 font-bold border-t border-slate-200">
                <tr>
                  <td colSpan={3} className="p-2.5 text-right border-r border-slate-200">
                    Total Payable Amount (SGD):
                  </td>
                  <td className="p-2.5 text-right font-mono text-emerald-800 text-sm">
                    SGD {typeof extraction.totalAmountSGD === 'number' ? extraction.totalAmountSGD.toFixed(2) : extraction.totalAmountSGD}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Additional Details Grid */}
        <div className="p-4 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs bg-white">
          <div>
            <strong className="text-slate-700 block mb-1">Supplier Address:</strong>
            <p className="text-slate-600 bg-slate-50 p-2 rounded border border-slate-200">
              {extraction.supplierAddress || 'N/A'}
            </p>
          </div>

          <div>
            <strong className="text-slate-700 block mb-1">Payment Instructions & Bank Account:</strong>
            <p className="text-slate-600 bg-slate-50 p-2 rounded border border-slate-200">
              {extraction.paymentInstructions || extraction.paymentBankAcc || 'N/A'}
            </p>
          </div>

          <div className="md:col-span-2">
            <strong className="text-slate-700 block mb-1">Special Notes & GST Information:</strong>
            <p className="text-slate-600 bg-slate-50 p-2 rounded border border-slate-200">
              {extraction.specialNotes || 'N/A'}
            </p>
          </div>
        </div>

      </div>

      {/* 2. PLAIN-ENGLISH SUMMARY & EXPLANATION FOR MADAM LIM */}
      <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-5 text-slate-800">
        <div className="flex items-center space-x-2 text-amber-900 font-bold text-sm mb-2">
          <Info className="w-4 h-4 text-amber-700" />
          <h4>PLAIN-ENGLISH SUMMARY &amp; EXPLANATION FOR MADAM LIM:</h4>
        </div>
        <div className="text-xs leading-relaxed space-y-2 whitespace-pre-line text-slate-700 font-sans">
          {extraction.summaryExplanation}
        </div>
      </div>

      {/* 3. RECOMMENDED NEXT STEP */}
      <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-5 text-emerald-950">
        <div className="flex items-center space-x-2 font-bold text-sm text-emerald-900 mb-2">
          <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600" />
          <h4>RECOMMENDED NEXT STEP:</h4>
        </div>
        <p className="text-xs leading-relaxed mb-3 text-emerald-900 font-medium">
          {extraction.needsHumanReview ? (
            <span>
              &ldquo;Review the flagged items above. Once verified, click <strong>Upload Directly to Google Sheet</strong> or copy the data row to target Sheet{' '}
              <a href={SPREADSHEET_URL} target="_blank" rel="noopener noreferrer" className="underline font-bold hover:text-emerald-700 break-all">
                01_Invoice_Extractions
              </a>.&rdquo;
            </span>
          ) : (
            <span>
              &ldquo;This invoice is verified clean. It is automatically uploaded to Google Sheet{' '}
              <a href={SPREADSHEET_URL} target="_blank" rel="noopener noreferrer" className="underline font-bold hover:text-emerald-700 break-all">
                01_Invoice_Extractions
              </a>.&rdquo;
            </span>
          )}
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => {
              if (!currentUser && onSignInNeeded) {
                onSignInNeeded();
              } else {
                onUploadToSheet(extraction);
              }
            }}
            disabled={isUploadingToSheet || extraction.uploadedToSheet}
            className={`px-4 py-2 font-bold text-xs rounded-lg shadow-sm transition-all flex items-center space-x-1.5 ${
              extraction.uploadedToSheet
                ? 'bg-slate-200 text-slate-600 cursor-not-allowed'
                : 'bg-emerald-700 hover:bg-emerald-800 text-white'
            }`}
          >
            <UploadCloud className="w-4 h-4" />
            <span>{extraction.uploadedToSheet ? '1. Uploaded to Google Sheet' : '1. Upload Directly to Google Sheet'}</span>
          </button>

          <a
            href={SPREADSHEET_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 bg-white hover:bg-emerald-100 text-emerald-800 font-bold text-xs rounded-lg border border-emerald-300 transition-colors inline-flex items-center space-x-1.5"
          >
            <ExternalLink className="w-4 h-4 text-emerald-600" />
            <span>2. Open Google Sheet 01_Invoice_Extractions</span>
          </a>
        </div>
      </div>

      {/* 4. IMPORTANT DISCLAIMER */}
      <div className="bg-slate-100 border border-slate-300 rounded-xl p-4 text-slate-700">
        <div className="flex items-center space-x-2 text-slate-900 font-bold text-xs mb-1">
          <ShieldAlert className="w-4 h-4 text-slate-600" />
          <h5>IMPORTANT DISCLAIMER:</h5>
        </div>
        <p className="text-xs italic leading-relaxed text-slate-600">
          &ldquo;{extraction.disclaimer}&rdquo;
        </p>
      </div>

    </div>
  );
};
