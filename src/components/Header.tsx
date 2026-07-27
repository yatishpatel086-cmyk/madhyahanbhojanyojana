import React from 'react';
import { Calendar, FileText, BarChart3, School, Sparkles, Download, Upload, Save, Check, Printer } from 'lucide-react';
import { SchoolMasterData } from '../types';
import { triggerPrint } from '../utils/printHelper';

interface HeaderProps {
  currentDate: string;
  onDateChange: (date: string) => void;
  activeTab: 'entry' | 'register' | 'monthly' | 'master';
  setActiveTab: (tab: 'entry' | 'register' | 'monthly' | 'master') => void;
  schoolMaster: SchoolMasterData;
  onSave: () => void;
  isSaved: boolean;
  onExport: () => void;
  onImport: () => void;
  onOpenAiModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentDate,
  onDateChange,
  activeTab,
  setActiveTab,
  schoolMaster,
  onSave,
  isSaved,
  onExport,
  onImport,
  onOpenAiModal,
}) => {
  return (
    <header className="bg-white border-b-8 border-blue-600 shadow-md print:hidden">
      {/* Top Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          
          {/* School Name & Badge */}
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-blue-900 text-white flex items-center justify-center font-black text-2xl shadow-lg border-2 border-blue-600 shrink-0">
              {schoolMaster.schoolName.charAt(0) || 'ભી'}
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-blue-950 tracking-tighter">
                  {schoolMaster.schoolName}
                </h1>
                <span className="bg-blue-100 text-blue-900 border border-blue-300 text-xs px-3 py-1 rounded-full font-black tracking-wider uppercase hidden sm:inline-block">
                  UDISE: {schoolMaster.udiseCode}
                </span>
              </div>
              <p className="text-blue-600 font-bold text-xs sm:text-sm tracking-[0.15em] uppercase mt-0.5">
                મધ્યાહન ભોજન અને અલ્પહાર પત્રક (PM POSHAN PORTAL)
              </p>
            </div>
          </div>

          {/* Date Picker & Quick Actions */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {/* Date Input */}
            <div className="flex items-center bg-slate-100 border-2 border-slate-300 rounded-xl px-3 py-1.5 shadow-sm">
              <Calendar className="w-4 h-4 text-blue-600 mr-2 shrink-0" />
              <input
                type="date"
                value={currentDate}
                onChange={(e) => onDateChange(e.target.value)}
                className="bg-transparent text-slate-900 text-sm font-black focus:outline-none cursor-pointer"
              />
            </div>

            {/* Save Button */}
            <button
              onClick={onSave}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-black uppercase tracking-wider transition-all shadow-md ${
                isSaved
                  ? 'bg-emerald-600 text-white border-2 border-emerald-500'
                  : 'bg-amber-500 hover:bg-amber-400 text-slate-950 border-2 border-amber-600'
              }`}
            >
              {isSaved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              {isSaved ? 'સેવ થયેલ' : 'સેવ કરો'}
            </button>

            {/* AI Report Button */}
            <button
              onClick={onOpenAiModal}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-black uppercase tracking-wider bg-purple-700 hover:bg-purple-800 text-white border-2 border-purple-500 shadow-md transition"
              title="AI રિપોર્ટ સમરી"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span className="hidden md:inline">AI અહેવાલ</span>
            </button>

            {/* Print Button */}
            <button
              onClick={() => {
                if (activeTab === 'register') {
                  triggerPrint('printable-daily-register');
                } else if (activeTab === 'monthly') {
                  triggerPrint('printable-monthly-report');
                } else if (activeTab === 'entry') {
                  triggerPrint('printable-daily-form');
                } else {
                  triggerPrint();
                }
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-black uppercase tracking-wider bg-emerald-800 hover:bg-emerald-900 text-white border-2 border-emerald-600 shadow-md transition"
              title="રિપોર્ટ / પત્રક પ્રિન્ટ કરો (Print)"
            >
              <Printer className="w-4 h-4 text-emerald-200" />
              <span className="hidden sm:inline">પ્રિન્ટ</span>
            </button>

            {/* Backup / Export / Import */}
            <div className="flex items-center bg-slate-100 rounded-xl p-1 border-2 border-slate-300">
              <button
                onClick={onExport}
                className="p-1.5 text-slate-700 hover:text-blue-900 rounded-lg hover:bg-slate-200 transition"
                title="ડેટા બેકઅપ ડાઉનલોડ (Export JSON)"
              >
                <Download className="w-4 h-4" />
              </button>
              <label
                className="p-1.5 text-slate-700 hover:text-blue-900 rounded-lg hover:bg-slate-200 cursor-pointer transition"
                title="ડેટા પુનઃપ્રાપ્ત કરો (Import JSON)"
              >
                <Upload className="w-4 h-4" />
                <input
                  type="file"
                  accept=".json"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (event) => {
                        const content = event.target?.result as string;
                        if (content) onImport();
                      };
                      reader.readAsText(file);
                    }
                  }}
                />
              </label>
            </div>
          </div>
        </div>

        {/* Tab Navigation Menu */}
        <nav className="mt-4 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none snap-x whitespace-nowrap border-t-2 border-slate-200 pt-3">
          <button
            onClick={() => setActiveTab('entry')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black uppercase tracking-wider transition shrink-0 ${
              activeTab === 'entry'
                ? 'bg-blue-900 text-white shadow-md ring-2 ring-blue-600'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300'
            }`}
          >
            <FileText className="w-4 h-4 text-amber-400" />
            <span>દૈનિક ડેટા એન્ટ્રી</span>
          </button>

          <button
            onClick={() => setActiveTab('register')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black uppercase tracking-wider transition shrink-0 ${
              activeTab === 'register'
                ? 'bg-blue-900 text-white shadow-md ring-2 ring-blue-600'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300'
            }`}
          >
            <FileText className="w-4 h-4 text-emerald-400" />
            <span>આજનું પત્રક (Register)</span>
          </button>

          <button
            onClick={() => setActiveTab('monthly')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black uppercase tracking-wider transition shrink-0 ${
              activeTab === 'monthly'
                ? 'bg-blue-900 text-white shadow-md ring-2 ring-blue-600'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-sky-400" />
            <span>માસિક અહેવાલ</span>
          </button>

          <button
            onClick={() => setActiveTab('master')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-black uppercase tracking-wider transition shrink-0 ${
              activeTab === 'master'
                ? 'bg-blue-900 text-white shadow-md ring-2 ring-blue-600'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300'
            }`}
          >
            <School className="w-4 h-4 text-teal-400" />
            <span>શાળા સંખ્યા વિગત</span>
          </button>
        </nav>
      </div>
    </header>
  );
};
