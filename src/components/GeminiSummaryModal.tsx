import React, { useState } from 'react';
import { SchoolMasterData, DailyMDMEntry } from '../types';
import { calculateEntryTotals } from '../utils/calculations';
import { Sparkles, X, Copy, Check, RefreshCw, AlertCircle } from 'lucide-react';

interface GeminiSummaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  entries: Record<string, DailyMDMEntry>;
  schoolMaster: SchoolMasterData;
}

export const GeminiSummaryModal: React.FC<GeminiSummaryModalProps> = ({
  isOpen,
  onClose,
  entries,
  schoolMaster,
}) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [remark, setRemark] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen) return null;

  const generateAiRemark = async () => {
    setLoading(true);
    setError(null);

    try {
      const now = new Date();
      const monthNamesGuj = [
        'જાન્યુઆરી', 'ફેબ્રુઆરી', 'માર્ચ', 'એપ્રિલ', 'મે', 'જૂન',
        'જુલાઈ', 'ઓગસ્ટ', 'સપ્ટેમ્બર', 'ઓક્ટોબર', 'નવેમ્બર', 'ડિસેમ્બર'
      ];
      
      let totalWorkingDays = 0;
      let totalMealsServed = 0;
      let totalHajar = 0;

      (Object.values(entries) as DailyMDMEntry[]).forEach((e) => {
        if (!e.isHoliday) {
          totalWorkingDays++;
          const totals = calculateEntryTotals(e);
          totalMealsServed += totals.mdm.grandTotal;
          totalHajar += totals.hajar.grandTotal;
        }
      });

      const avgAttendance = totalWorkingDays > 0 ? Math.round(totalHajar / totalWorkingDays) : 0;

      const res = await fetch('/api/generate-remark', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          monthName: monthNamesGuj[now.getMonth()],
          year: now.getFullYear(),
          totalWorkingDays,
          totalMealsServed,
          avgAttendance,
          schoolName: schoolMaster.schoolName,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to generate remark');
      }

      setRemark(json.remark);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'AI રિપોર્ટ જનરેટ કરવામાં સમસ્યા આવી');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (remark) {
      navigator.clipboard.writeText(remark);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 space-y-5 border border-slate-200">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-purple-100 text-purple-700 rounded-xl">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-base">
                AI નિરીક્ષણ રીમાર્કસ જનરેટર
              </h3>
              <p className="text-xs text-slate-500">
                મધ્યાહન ભોજન સુપરવાઈઝર અને આચાર્યશ્રી માટે
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="space-y-4">
          {!remark && !loading && !error && (
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-center space-y-3">
              <p className="text-xs text-slate-600">
                આ મહિનાના ડેટાના આધારે નિરીક્ષણ પત્રક માટે સત્તાવાર રીમાર્કસ તૈયાર કરવા નીચે આપેલ બટન પર ક્લિક કરો.
              </p>
              <button
                onClick={generateAiRemark}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs sm:text-sm shadow-md transition"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>AI રીમાર્કસ જનરેટ કરો</span>
              </button>
            </div>
          )}

          {loading && (
            <div className="p-8 text-center space-y-3">
              <RefreshCw className="w-8 h-8 text-purple-600 animate-spin mx-auto" />
              <p className="text-xs font-bold text-purple-900">
                AI દ્વારા મધ્યાહન ભોજન રિપોર્ટનો અભ્યાસ કરી રીમાર્કસ તૈયાર થઈ રહ્યા છે...
              </p>
            </div>
          )}

          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-800 space-y-2">
              <div className="flex items-center gap-2 font-bold text-red-900">
                <AlertCircle className="w-4 h-4" />
                <span>ભૂલ:</span>
              </div>
              <p>{error}</p>
              <button
                onClick={generateAiRemark}
                className="mt-2 text-xs font-bold underline text-red-700 hover:text-red-900"
              >
                ફરી પ્રયાસ કરો
              </button>
            </div>
          )}

          {remark && !loading && (
            <div className="space-y-3">
              <div className="p-4 bg-purple-50/80 border border-purple-200 rounded-2xl text-xs text-purple-950 font-medium whitespace-pre-line leading-relaxed">
                {remark}
              </div>

              <div className="flex items-center justify-between gap-2">
                <button
                  onClick={generateAiRemark}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>ફરી બનાવો</span>
                </button>

                <button
                  onClick={copyToClipboard}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold shadow-sm"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'કોપી થયેલ' : 'રીમાર્કસ કોપી કરો'}</span>
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
