import React from 'react';
import { SAMPLE_DOCUMENTS } from '../data/sampleDocuments';
import { SampleDocument } from '../types';
import { Sparkles, FileText, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface SampleSelectorProps {
  onSelectSample: (sample: SampleDocument) => void;
  isLoading: boolean;
}

export const SampleSelector: React.FC<SampleSelectorProps> = ({ onSelectSample, isLoading }) => {
  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5 mb-6">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-4 h-4 text-amber-600" />
          <h3 className="text-sm font-semibold text-slate-800">
            Quick Test Samples (Click to Extract Immediately)
          </h3>
        </div>
        <span className="text-xs text-slate-500 hidden sm:inline">
          Pre-loaded Singapore hardware supplier scenarios
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {SAMPLE_DOCUMENTS.map((sample) => {
          let badgeBg = 'bg-emerald-100 text-emerald-800 border-emerald-300';
          let Icon = CheckCircle2;
          if (sample.badgeColor === 'amber') {
            badgeBg = 'bg-amber-100 text-amber-800 border-amber-300';
            Icon = AlertTriangle;
          } else if (sample.badgeColor === 'red') {
            badgeBg = 'bg-rose-100 text-rose-800 border-rose-300';
            Icon = AlertTriangle;
          }

          return (
            <button
              key={sample.id}
              disabled={isLoading}
              onClick={() => onSelectSample(sample)}
              className="text-left bg-white p-3 rounded-lg border border-slate-200 hover:border-amber-500 hover:shadow-sm transition-all group disabled:opacity-50 disabled:cursor-not-allowed flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-semibold text-xs text-slate-900 group-hover:text-amber-700 truncate">
                    {sample.supplier}
                  </span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded border font-medium whitespace-nowrap flex items-center ${badgeBg}`}>
                    <Icon className="w-2.5 h-2.5 mr-1 shrink-0" />
                    {sample.badge}
                  </span>
                </div>
                <p className="text-xs text-slate-600 line-clamp-2 mt-1">
                  {sample.description}
                </p>
              </div>

              <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span className="flex items-center text-slate-700">
                  <FileText className="w-3 h-3 mr-1 text-slate-400" />
                  {sample.docType}
                </span>
                <span className="text-amber-600 font-medium group-hover:underline">
                  Load & Extract &rarr;
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
