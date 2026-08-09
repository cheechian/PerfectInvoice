import React from 'react';
import { User } from 'firebase/auth';
import { ShieldCheck, FileSpreadsheet, Building2, HelpCircle, LogOut, CheckCircle, Sparkles } from 'lucide-react';

interface HeaderProps {
  currentUser: User | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenGuide: () => void;
  historyCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  onSignIn,
  onSignOut,
  onOpenGuide,
  historyCount,
}) => {
  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          
          {/* Left: Brand & Company */}
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center font-bold text-xl shadow-inner tracking-wider shrink-0">
              PI
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-xl font-bold tracking-tight text-white">PerfectInvoice</h1>
                <span className="bg-amber-500/20 text-amber-300 text-xs px-2 py-0.5 rounded font-medium border border-amber-500/30">
                  AP Extraction Assistant
                </span>
              </div>
              <p className="text-xs text-slate-400 flex items-center mt-0.5">
                <Building2 className="w-3.5 h-3.5 mr-1 text-slate-400 shrink-0" />
                Tailored for <strong className="text-slate-200 ml-1 font-medium">Boon Huat Hardware & Supplies Pte Ltd</strong> (Toa Payoh)
              </p>
            </div>
          </div>

          {/* Right: Actions, Google Sheet Link & Google Auth */}
          <div className="flex items-center flex-wrap gap-2 text-xs">
            
            <a
              href="https://docs.google.com/spreadsheets/d/1nhFLSlPBOF76K9swUPJtBV4GeO3sVZPY7G4v7N9OO2w/edit?gid=402516533#gid=402516533"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-3 py-1.5 rounded-md bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-600/40 text-emerald-300 transition-colors font-medium"
              title="Open Google Sheet 01_Invoice_Extractions"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 mr-1.5 text-emerald-400 shrink-0" />
              <span>01_Invoice_Extractions Sheet</span>
            </a>

            <button
              onClick={onOpenGuide}
              className="inline-flex items-center px-3 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
            >
              <HelpCircle className="w-3.5 h-3.5 mr-1 text-amber-400 shrink-0" />
              <span>Madam Lim Guidance</span>
            </button>

            {/* Google Authentication Button */}
            {currentUser ? (
              <div className="flex items-center space-x-2 bg-slate-800 border border-emerald-500/40 px-2.5 py-1 rounded-md text-emerald-300">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="font-medium text-[11px] truncate max-w-[140px]" title={currentUser.email || currentUser.displayName || 'Google Account'}>
                  {currentUser.displayName || currentUser.email || 'Sheets Connected'}
                </span>
                <button
                  onClick={onSignOut}
                  className="p-1 hover:bg-slate-700 text-slate-400 hover:text-white rounded transition-colors"
                  title="Sign out of Google"
                >
                  <LogOut className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <button
                onClick={onSignIn}
                className="inline-flex items-center px-3 py-1.5 rounded-md bg-white hover:bg-slate-100 text-slate-900 font-bold transition-all border border-slate-300 shadow-sm"
                title="Sign in with Google to enable direct auto-upload to Google Sheets"
              >
                <svg className="w-3.5 h-3.5 mr-1.5 shrink-0" viewBox="0 0 48 48">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                </svg>
                <span>Connect Google Sheets</span>
              </button>
            )}

            <div className="hidden xl:flex items-center px-2.5 py-1 bg-slate-800/80 rounded border border-slate-700 text-slate-300">
              <ShieldCheck className="w-3.5 h-3.5 mr-1 text-blue-400" />
              <span>Processed: <strong>{historyCount}</strong></span>
            </div>

          </div>

        </div>
      </div>
    </header>
  );
};
