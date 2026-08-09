import React, { useState, useEffect } from 'react';
import { User } from 'firebase/auth';
import { Header } from './components/Header';
import { SampleSelector } from './components/SampleSelector';
import { UploadSection } from './components/UploadSection';
import { ExtractionResults } from './components/ExtractionResults';
import { HistoryTable } from './components/HistoryTable';
import { GuidanceModal } from './components/GuidanceModal';
import { InvoiceExtraction, SampleDocument } from './types';
import { SAMPLE_DOCUMENTS } from './data/sampleDocuments';
import { initAuthListener, googleSignIn, googleSignOut, getCachedAccessToken } from './lib/firebaseAuth';
import { appendInvoiceToGoogleSheet, SPREADSHEET_URL } from './lib/googleSheets';
import { AlertCircle, FileCheck2, ArrowLeft, FileText, CheckCircle2 } from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [extractions, setExtractions] = useState<InvoiceExtraction[]>(() => {
    // Pre-populate with initial sample extractions so Madam Lim sees immediate data
    return SAMPLE_DOCUMENTS.map((s) => s.mockExtraction);
  });

  const [currentExtraction, setCurrentExtraction] = useState<InvoiceExtraction | null>(
    SAMPLE_DOCUMENTS[0].mockExtraction
  );

  const [isLoading, setIsLoading] = useState(false);
  const [isUploadingToSheet, setIsUploadingToSheet] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  // Initialize Firebase Google Auth listener
  useEffect(() => {
    const unsubscribe = initAuthListener(
      (user) => setCurrentUser(user),
      () => setCurrentUser(null)
    );
    return () => unsubscribe();
  }, []);

  const handleSignIn = async () => {
    try {
      const { user } = await googleSignIn();
      setCurrentUser(user);
      setToastMessage(`Connected Google account: ${user.email || user.displayName}. Google Sheets direct upload is enabled!`);
      setTimeout(() => setToastMessage(null), 5000);
    } catch (err: any) {
      console.error('Sign-in error:', err);
      setErrorMessage(`Google Sign-In failed: ${err.message}`);
    }
  };

  const handleSignOut = async () => {
    await googleSignOut();
    setCurrentUser(null);
    setToastMessage('Signed out from Google Sheets.');
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Upload an extraction to Google Sheets
  const handleUploadToSheet = async (targetExtraction: InvoiceExtraction) => {
    const token = getCachedAccessToken();
    if (!token) {
      // Trigger sign-in flow
      try {
        const { accessToken } = await googleSignIn();
        await performSheetUpload(targetExtraction, accessToken);
      } catch (err: any) {
        setErrorMessage(`Sign in with Google to enable upload: ${err.message}`);
      }
    } else {
      await performSheetUpload(targetExtraction, token);
    }
  };

  const performSheetUpload = async (targetExtraction: InvoiceExtraction, token: string) => {
    setIsUploadingToSheet(true);
    setErrorMessage(null);

    const res = await appendInvoiceToGoogleSheet(token, targetExtraction);
    setIsUploadingToSheet(false);

    if (res.success) {
      const now = new Date().toISOString();
      // Update local state
      const updatedItem: InvoiceExtraction = {
        ...targetExtraction,
        uploadedToSheet: true,
        uploadedAt: now,
        sheetUploadError: undefined,
      };

      setExtractions((prev) =>
        prev.map((e) => (e.id === targetExtraction.id ? updatedItem : e))
      );

      if (currentExtraction?.id === targetExtraction.id) {
        setCurrentExtraction(updatedItem);
      }

      setToastMessage(`Successfully uploaded Invoice #${targetExtraction.invoiceNo || ''} directly to 01_Invoice_Extractions Google Sheet!`);
      setTimeout(() => setToastMessage(null), 5000);
    } else {
      const errorMsg = res.error || 'Failed to upload row to Google Sheet.';
      const updatedItem: InvoiceExtraction = {
        ...targetExtraction,
        sheetUploadError: errorMsg,
      };

      setExtractions((prev) =>
        prev.map((e) => (e.id === targetExtraction.id ? updatedItem : e))
      );

      if (currentExtraction?.id === targetExtraction.id) {
        setCurrentExtraction(updatedItem);
      }

      setErrorMessage(`Google Sheet Upload Error: ${errorMsg}`);
    }
  };

  // Auto-upload if clean (no review flags, needsHumanReview === false)
  const processAutoUploadIfClean = async (ext: InvoiceExtraction) => {
    if (!ext.needsHumanReview) {
      const token = getCachedAccessToken();
      if (token) {
        console.log('Invoice verified clean & user authenticated. Auto-uploading to Google Sheets...');
        await performSheetUpload(ext, token);
      } else {
        console.log('Invoice verified clean. Sign in to auto-upload to Google Sheets.');
      }
    }
  };

  // Handle uploading file
  const handleExtractFile = async (file: File) => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const fileBase64 = reader.result as string;
          const response = await fetch('/api/extract-invoice', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              fileName: file.name,
              mimeType: file.type || 'application/octet-stream',
              fileBase64,
            }),
          });

          if (!response.ok) {
            const errData = await response.json().catch(() => ({}));
            throw new Error(errData.error || `Server error: ${response.status}`);
          }

          const result: InvoiceExtraction = await response.json();
          setExtractions((prev) => [result, ...prev]);
          setCurrentExtraction(result);

          // If clean, auto upload to Google Sheets!
          await processAutoUploadIfClean(result);
        } catch (err: any) {
          console.error('Extraction failed:', err);
          setErrorMessage(err.message || 'Failed to extract document. Please check server logs.');
        } finally {
          setIsLoading(false);
        }
      };

      reader.onerror = () => {
        setErrorMessage('Failed to read file from disk.');
        setIsLoading(false);
      };

      reader.readAsDataURL(file);
    } catch (err: any) {
      setErrorMessage(err.message || 'An error occurred during file upload.');
      setIsLoading(false);
    }
  };

  // Handle extracting text
  const handleExtractText = async (text: string, title = 'Pasted Invoice Text') => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/extract-invoice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: title,
          mimeType: 'text/plain',
          rawText: text,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Server error: ${response.status}`);
      }

      const result: InvoiceExtraction = await response.json();
      setExtractions((prev) => [result, ...prev]);
      setCurrentExtraction(result);

      // If clean, auto upload to Google Sheets!
      await processAutoUploadIfClean(result);
    } catch (err: any) {
      console.error('Text extraction failed:', err);
      setErrorMessage(err.message || 'Failed to extract data from text.');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle selecting a sample document
  const handleSelectSample = (sample: SampleDocument) => {
    setErrorMessage(null);
    const updatedExt: InvoiceExtraction = {
      ...sample.mockExtraction,
      id: 'ext-' + Date.now(),
      extractedAt: new Date().toISOString(),
    };

    setCurrentExtraction(updatedExt);
    setExtractions((prev) => {
      const exists = prev.some((e) => e.invoiceNo === updatedExt.invoiceNo);
      return exists ? prev : [updatedExt, ...prev];
    });

    // If clean sample selected, try auto-upload
    processAutoUploadIfClean(updatedExt);
  };

  const handleClearHistory = () => {
    if (window.confirm('Are you sure you want to clear the extraction history log?')) {
      setExtractions([]);
      setCurrentExtraction(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans antialiased flex flex-col">
      
      {/* Top Navigation */}
      <Header
        currentUser={currentUser}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        onOpenGuide={() => setIsGuideOpen(true)}
        historyCount={extractions.length}
      />

      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="bg-emerald-600 text-white px-4 py-2 text-xs font-semibold flex items-center justify-center space-x-2 shadow-md">
          <CheckCircle2 className="w-4 h-4 text-emerald-200" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        
        {/* Welcome Callout Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 border border-slate-800 text-white rounded-2xl p-5 sm:p-6 shadow-md relative overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded text-[11px] font-bold bg-amber-500 text-slate-950 uppercase tracking-wider mb-2">
                AP Automation Assistant
              </span>
              <h2 className="text-lg sm:text-xl font-bold tracking-tight">
                Automated Accounts Payable Data Extraction for Boon Huat Hardware
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-3xl leading-relaxed">
                Extract key supplier details, line items, standardized YYYY-MM-DD dates, due dates, and payment instructions with zero supplier bias. Clean invoices without issues are <strong className="text-emerald-300 font-semibold">directly uploaded to Google Sheet 01_Invoice_Extractions</strong> automatically.
              </p>
            </div>

            <div className="flex items-center space-x-2 shrink-0">
              <button
                onClick={() => setIsGuideOpen(true)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-300 font-semibold text-xs rounded-lg transition-colors flex items-center justify-center space-x-1"
              >
                <FileCheck2 className="w-4 h-4 text-amber-400" />
                <span>Madam Lim Rules &amp; FAQ</span>
              </button>
            </div>
          </div>
        </div>

        {/* Error Alert if any */}
        {errorMessage && (
          <div className="bg-rose-50 border border-rose-300 text-rose-900 rounded-xl p-4 text-xs flex items-start justify-between gap-3 shadow-sm">
            <div className="flex items-start space-x-2">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <strong className="block font-bold">Notice:</strong>
                <span>{errorMessage}</span>
              </div>
            </div>
            <button
              onClick={() => setErrorMessage(null)}
              className="text-rose-600 hover:text-rose-800 font-bold text-xs underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Quick Test Samples Selector */}
        <SampleSelector
          onSelectSample={handleSelectSample}
          isLoading={isLoading}
        />

        {/* Upload or Text Input Section */}
        <UploadSection
          onExtractFile={handleExtractFile}
          onExtractText={handleExtractText}
          isLoading={isLoading}
        />

        {/* Extraction Results View */}
        {currentExtraction ? (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
                <FileText className="w-4 h-4 text-amber-600" />
                <span>Active Extraction Analysis</span>
              </h3>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentExtraction(null)}
                  className="text-xs text-slate-500 hover:text-slate-800 flex items-center space-x-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Collapse View</span>
                </button>
              </div>
            </div>

            <ExtractionResults
              extraction={currentExtraction}
              currentUser={currentUser}
              onUploadToSheet={handleUploadToSheet}
              isUploadingToSheet={isUploadingToSheet}
              onSignInNeeded={handleSignIn}
            />
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-slate-500 shadow-sm">
            <FileCheck2 className="w-10 h-10 mx-auto text-slate-300 mb-2" />
            <h4 className="text-sm font-semibold text-slate-700">No Document Selected</h4>
            <p className="text-xs mt-1 text-slate-500">
              Upload an accounts payable file above or click a quick sample to view structured extractions.
            </p>
          </div>
        )}

        {/* Audit Log & History Table */}
        <HistoryTable
          extractions={extractions}
          onSelectExtraction={(ext) => {
            setCurrentExtraction(ext);
            window.scrollTo({ top: 300, behavior: 'smooth' });
          }}
          onClearHistory={handleClearHistory}
          currentUser={currentUser}
          onUploadToSheet={handleUploadToSheet}
        />

      </main>

      {/* Guidance Modal */}
      <GuidanceModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 py-6 text-xs mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-2">
          <p className="text-slate-300">
            <strong>PerfectInvoice</strong> &mdash; Tailored AI Support Assistant for Boon Huat Hardware &amp; Supplies Pte Ltd (Toa Payoh)
          </p>
          <p className="text-[11px] text-slate-500 max-w-2xl mx-auto">
            Grounding all extractions strictly in document content. Direct automated append to Google Sheet <a href={SPREADSHEET_URL} target="_blank" rel="noopener noreferrer" className="text-slate-400 underline">01_Invoice_Extractions</a>.
          </p>
        </div>
      </footer>

    </div>
  );
}
