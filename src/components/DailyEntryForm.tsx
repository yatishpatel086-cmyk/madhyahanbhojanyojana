import React, { useState } from 'react';
import { DailyMDMEntry, SectionKey, CategoryKey, GenderKey, SchoolMasterData, WeeklyMenuItem } from '../types';
import { calculateEntryTotals, calculateEnrollmentTotal, summarizeCategoryGender, getStdLabel, getStdSubLabel } from '../utils/calculations';
import { triggerPrint } from '../utils/printHelper';
import { Users, Utensils, Coffee, Copy, RefreshCw, CheckCircle2, ShieldAlert, ChevronDown, ChevronUp, Sparkles, Printer, Lock, Unlock } from 'lucide-react';
import { Std7ALoginModal } from './Std7ALoginModal';

interface DailyEntryFormProps {
  entry: DailyMDMEntry;
  onChange: (updatedEntry: DailyMDMEntry) => void;
  schoolMaster: SchoolMasterData;
  weeklyMenu: WeeklyMenuItem[];
  onSubmit?: () => void;
}

export const DailyEntryForm: React.FC<DailyEntryFormProps> = ({
  entry,
  onChange,
  schoolMaster,
  weeklyMenu,
  onSubmit,
}) => {
  const [submittedMessage, setSubmittedMessage] = useState<boolean>(false);
  // Mode: 'matrix' (fast full grid), 'section' (tab by section: Hajar, MDM, Alpahar), 'class' (focus single class)
  const [viewMode, setViewMode] = useState<'matrix' | 'section' | 'class'>('section');
  const [activeSection, setActiveSection] = useState<SectionKey>('hajar');
  const [activeStd, setActiveStd] = useState<number>(1);
  const [expandedStd, setExpandedStd] = useState<number | null>(null);

  // Std 7-A Authentication State
  const [isStd7AUnlocked, setIsStd7AUnlocked] = useState<boolean>(() => {
    return localStorage.getItem('std7a_unlocked') === 'true';
  });
  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);

  // Totals calculations
  const totals = calculateEntryTotals(entry);
  const enrollmentTotals = calculateEnrollmentTotal(schoolMaster);

  // Today menu item
  const dayOfWeek = new Date(entry.date).getDay(); // 0 is Sun, 1 is Mon...
  const todayMenuIndex = dayOfWeek === 0 ? 5 : dayOfWeek - 1; // Map Sunday to Sat or show
  const suggestedMenu = weeklyMenu[todayMenuIndex] || weeklyMenu[0];

  // Handler to update specific count
  const handleCountChange = (
    std: number,
    section: SectionKey,
    category: CategoryKey,
    gender: GenderKey,
    value: number
  ) => {
    if (std === 71 && !isStd7AUnlocked) {
      setIsLoginModalOpen(true);
      return;
    }

    const val = Math.max(0, isNaN(value) ? 0 : value);

    const updatedClassList = entry.classList.map((c) => {
      if (c.std !== std) return c;
      
      // If updating attendance ('hajar'), automatically update MDM and Alpahar as well
      if (section === 'hajar') {
        return {
          ...c,
          hajar: {
            ...c.hajar,
            [category]: {
              ...c.hajar[category],
              [gender]: val,
            },
          },
          mdm: {
            ...c.mdm,
            [category]: {
              ...c.mdm[category],
              [gender]: val,
            },
          },
          alpahar: {
            ...c.alpahar,
            [category]: {
              ...c.alpahar[category],
              [gender]: val,
            },
          },
        };
      }

      return {
        ...c,
        [section]: {
          ...c[section],
          [category]: {
            ...c[section][category],
            [gender]: val,
          },
        },
      };
    });

    onChange({
      ...entry,
      classList: updatedClassList,
    });
  };

  // Action: Copy Present (Hajar) count to MDM & Alpahar
  const copyHajarToLabharthi = () => {
    const updatedClassList = entry.classList.map((c) => ({
      ...c,
      mdm: JSON.parse(JSON.stringify(c.hajar)),
      alpahar: JSON.parse(JSON.stringify(c.hajar)),
    }));
    onChange({
      ...entry,
      classList: updatedClassList,
    });
  };

  // Action: Fill 100% Master Enrollment into Present, MDM, and Alpahar
  const fillFullEnrollment = () => {
    const updatedClassList = schoolMaster.enrollmentList.map((cl) => ({
      std: cl.std,
      hajar: JSON.parse(JSON.stringify(cl.enrolled)),
      mdm: JSON.parse(JSON.stringify(cl.enrolled)),
      alpahar: JSON.parse(JSON.stringify(cl.enrolled)),
    }));
    onChange({
      ...entry,
      classList: updatedClassList,
    });
  };

  // Action: Clear all numbers to 0
  const resetAllCounts = () => {
    const updatedClassList = entry.classList.map((c) => ({
      std: c.std,
      hajar: { st: { kumar: 0, kanya: 0 }, obc: { kumar: 0, kanya: 0 }, sc: { kumar: 0, kanya: 0 }, other: { kumar: 0, kanya: 0 } },
      mdm: { st: { kumar: 0, kanya: 0 }, obc: { kumar: 0, kanya: 0 }, sc: { kumar: 0, kanya: 0 }, other: { kumar: 0, kanya: 0 } },
      alpahar: { st: { kumar: 0, kanya: 0 }, obc: { kumar: 0, kanya: 0 }, sc: { kumar: 0, kanya: 0 }, other: { kumar: 0, kanya: 0 } },
    }));
    onChange({
      ...entry,
      classList: updatedClassList,
    });
  };

  // Class Teacher Quick Action 1: Fill 100% Enrollment for a single class
  const fillClassFullEnrollment = (std: number) => {
    if (std === 71 && !isStd7AUnlocked) {
      setIsLoginModalOpen(true);
      return;
    }

    const classEnrollment = schoolMaster.enrollmentList.find((cl) => cl.std === std);
    if (!classEnrollment) return;

    const updatedClassList = entry.classList.map((c) => {
      if (c.std !== std) return c;
      return {
        ...c,
        hajar: JSON.parse(JSON.stringify(classEnrollment.enrolled)),
        mdm: JSON.parse(JSON.stringify(classEnrollment.enrolled)),
        alpahar: JSON.parse(JSON.stringify(classEnrollment.enrolled)),
      };
    });
    onChange({
      ...entry,
      classList: updatedClassList,
    });
  };

  // Class Teacher Quick Action 2: Copy Hajar to MDM & Alpahar for a single class
  const copyClassHajarToLabharthi = (std: number) => {
    if (std === 71 && !isStd7AUnlocked) {
      setIsLoginModalOpen(true);
      return;
    }

    const updatedClassList = entry.classList.map((c) => {
      if (c.std !== std) return c;
      return {
        ...c,
        mdm: JSON.parse(JSON.stringify(c.hajar)),
        alpahar: JSON.parse(JSON.stringify(c.hajar)),
      };
    });
    onChange({
      ...entry,
      classList: updatedClassList,
    });
  };

  // Class Teacher Quick Action 3: Reset counts for a single class
  const resetClassCounts = (std: number) => {
    if (std === 71 && !isStd7AUnlocked) {
      setIsLoginModalOpen(true);
      return;
    }

    const updatedClassList = entry.classList.map((c) => {
      if (c.std !== std) return c;
      return {
        ...c,
        hajar: { st: { kumar: 0, kanya: 0 }, obc: { kumar: 0, kanya: 0 }, sc: { kumar: 0, kanya: 0 }, other: { kumar: 0, kanya: 0 } },
        mdm: { st: { kumar: 0, kanya: 0 }, obc: { kumar: 0, kanya: 0 }, sc: { kumar: 0, kanya: 0 }, other: { kumar: 0, kanya: 0 } },
        alpahar: { st: { kumar: 0, kanya: 0 }, obc: { kumar: 0, kanya: 0 }, sc: { kumar: 0, kanya: 0 }, other: { kumar: 0, kanya: 0 } },
      };
    });
    onChange({
      ...entry,
      classList: updatedClassList,
    });
  };

  // Format date Gujarati
  const dateObj = new Date(entry.date);
  const dateGujString = dateObj.toLocaleDateString('gu-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div id="printable-daily-form" className="space-y-6">
      
      {/* Top Banner & Quick Controls */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
                દૈનિક પત્રક એન્ટ્રી
              </span>
              <span className="text-xs text-slate-500 font-medium">{dateGujString}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-800 mt-1">
              {entry.isHoliday ? 'શાળા રજા પત્રક' : 'હાજરી, મધ્યાહન ભોજન અને અલ્પહાર પત્રક'}
            </h2>
          </div>

          {/* Holiday Toggle & Today's Menu */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Std 7-A Login Status Badge */}
            <button
              type="button"
              onClick={() => {
                if (isStd7AUnlocked) {
                  localStorage.removeItem('std7a_unlocked');
                  setIsStd7AUnlocked(false);
                } else {
                  setIsLoginModalOpen(true);
                }
              }}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition shadow-sm border ${
                isStd7AUnlocked
                  ? 'bg-emerald-100 text-emerald-900 border-emerald-300 hover:bg-emerald-200'
                  : 'bg-amber-100 text-amber-900 border-amber-300 hover:bg-amber-200'
              }`}
              title="ધોરણ ૭-અ વર્ગ શિક્ષક લૉગિન (7096737731)"
            >
              {isStd7AUnlocked ? (
                <>
                  <Unlock className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>ધોરણ ૭-અ અનલોક (૭૦૯૬૭૩૭૭૩૧)</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4 text-amber-700 shrink-0" />
                  <span>ધોરણ ૭-અ શિક્ષક લૉગિન (૭૦૯૬૭૩૭૭૩૧)</span>
                </>
              )}
            </button>

            <label className="flex items-center gap-2 cursor-pointer bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-xl border border-slate-300 transition text-sm font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={entry.isHoliday || false}
                onChange={(e) => onChange({ ...entry, isHoliday: e.target.checked })}
                className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500 cursor-pointer"
              />
              <span>આજે શાળામાં રજા છે?</span>
            </label>
          </div>
        </div>

        {/* If Holiday is Checked */}
        {entry.isHoliday ? (
          <div className="mt-4 p-4 bg-amber-50 rounded-xl border border-amber-200">
            <p className="text-sm font-bold text-amber-900">રજા અંગે વિગત:</p>
            <input
              type="text"
              placeholder="રજાનું કારણ લખો (દા.ત. જાહેર રજા / રવિવાર / જાહેર તહેવાર)"
              value={entry.holidayReason || ''}
              onChange={(e) => onChange({ ...entry, holidayReason: e.target.value })}
              className="mt-2 w-full px-3 py-2 border border-amber-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
        ) : (
          /* Normal School Day Quick Fill Actions */
          <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            
            {/* Fast Batch Controls */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={copyHajarToLabharthi}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold shadow-sm transition"
                title="હાજર વિદ્યાર્થીઓને મધ્યાહન ભોજન અને અલ્પહારમાં કોપી કરો"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>હાજરી મુજબ લાભાર્થી સેટ કરો</span>
              </button>

              <button
                type="button"
                onClick={fillFullEnrollment}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold shadow-sm transition"
                title="શાળાની ૧૦૦% નોંધાયેલ સંખ્યા ભરો"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>૧૦૦% હાજરી ભરો</span>
              </button>

              <button
                type="button"
                onClick={resetAllCounts}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition border border-slate-300"
                title="તમામ આંકડા શૂન્ય કરો"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>રીસેટ</span>
              </button>

              <button
                type="button"
                onClick={() => triggerPrint('printable-daily-form')}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-900 hover:bg-blue-950 text-white text-xs font-bold transition shadow-sm ml-auto"
                title="પત્રક / અહેવાલ પ્રિન્ટ કરો"
              >
                <Printer className="w-3.5 h-3.5 text-amber-300" />
                <span>પ્રિન્ટ (Print)</span>
              </button>
            </div>

          </div>
        )}
      </div>

      {/* Summary KPI Badges Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Present Summary */}
        <div className={`p-6 rounded-3xl transition-all shadow-xl ${
          activeSection === 'hajar' && viewMode === 'section'
            ? 'bg-blue-900 text-white ring-4 ring-blue-600'
            : 'bg-blue-950 text-white opacity-95'
        }`}>
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold uppercase tracking-wider opacity-90">કુલ હાજરી</h2>
              <span className="text-xs font-black uppercase bg-blue-800 text-blue-200 px-2.5 py-1 rounded-full">TOTAL ATTENDANCE</span>
            </div>
            <p className="text-xs italic opacity-75 mt-1">Total School Attendance</p>
          </div>
          <div className="mt-6 flex justify-between items-baseline">
            <div>
              <div className="text-5xl sm:text-6xl font-black leading-none text-white">{totals.hajar.grandTotal}</div>
              <div className="text-xs font-black mt-2 uppercase tracking-widest text-blue-200">
                / {enrollmentTotals.grandTotal} નોંધાયેલ
              </div>
            </div>
            <div className="text-right space-y-1 text-xs font-bold text-blue-200">
              <div>કુમાર: <span className="text-white text-base font-black">{totals.hajar.kumar}</span></div>
              <div>કન્યા: <span className="text-white text-base font-black">{totals.hajar.kanya}</span></div>
            </div>
          </div>
        </div>

        {/* MDM Summary */}
        <div className={`p-6 rounded-3xl transition-all shadow-xl ${
          activeSection === 'mdm' && viewMode === 'section'
            ? 'bg-emerald-600 text-white ring-4 ring-emerald-400'
            : 'bg-emerald-700 text-white opacity-95'
        }`}>
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold uppercase tracking-wider opacity-90">મધ્યાહન ભોજન</h2>
              <span className="text-xs font-black uppercase bg-emerald-800 text-emerald-200 px-2.5 py-1 rounded-full">MIDDAY MEAL</span>
            </div>
            <p className="text-xs italic opacity-75 mt-1">Meal Beneficiaries</p>
          </div>
          <div className="mt-6 flex justify-between items-baseline">
            <div>
              <div className="text-5xl sm:text-6xl font-black leading-none text-white">{totals.mdm.grandTotal}</div>
              <div className="text-xs font-black mt-2 uppercase tracking-widest text-emerald-100">
                ({totals.hajar.grandTotal > 0 ? Math.round((totals.mdm.grandTotal / totals.hajar.grandTotal) * 100) : 0}% લાભ)
              </div>
            </div>
            <div className="text-right space-y-1 text-xs font-bold text-emerald-100">
              <div>૧-૫: <span className="text-white text-base font-black">{totals.primaryMdm}</span></div>
              <div>૬-૮: <span className="text-white text-base font-black">{totals.upperPrimaryMdm}</span></div>
            </div>
          </div>
        </div>

        {/* Alpahar Summary */}
        <div className={`p-6 rounded-3xl transition-all shadow-xl ${
          activeSection === 'alpahar' && viewMode === 'section'
            ? 'bg-amber-600 text-white ring-4 ring-amber-400'
            : 'bg-amber-700 text-white opacity-95'
        }`}>
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold uppercase tracking-wider opacity-90">અલ્પહાર (નાસ્તો)</h2>
              <span className="text-xs font-black uppercase bg-amber-800 text-amber-100 px-2.5 py-1 rounded-full">SNACKS</span>
            </div>
            <p className="text-xs italic opacity-75 mt-1">Morning Snacks Beneficiaries</p>
          </div>
          <div className="mt-6 flex justify-between items-baseline">
            <div>
              <div className="text-5xl sm:text-6xl font-black leading-none text-white">{totals.alpahar.grandTotal}</div>
              <div className="text-xs font-black mt-2 uppercase tracking-widest text-amber-100">
                વિદ્યાર્થીઓ લાભાર્થી
              </div>
            </div>
            <div className="text-right space-y-1 text-xs font-bold text-amber-100">
              <div>કુમાર: <span className="text-white text-base font-black">{totals.alpahar.kumar}</span></div>
              <div>કન્યા: <span className="text-white text-base font-black">{totals.alpahar.kanya}</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* Entry Mode View Selector Buttons */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            ડેટા એન્ટ્રી પદ્ધતિ પસંદ કરો:
          </span>
          <div className="w-full sm:w-auto flex items-center overflow-x-auto bg-slate-100 p-1.5 rounded-xl border border-slate-200 text-xs font-semibold gap-1 whitespace-nowrap scrollbar-none">
            <button
              type="button"
              onClick={() => setViewMode('section')}
              className={`px-3 py-2 rounded-lg transition shrink-0 ${
                viewMode === 'section'
                  ? 'bg-slate-900 text-white shadow-sm font-black'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              ૧. વિભાગ મુજબ (Section Tabs)
            </button>
            <button
              type="button"
              onClick={() => setViewMode('matrix')}
              className={`px-3 py-2 rounded-lg transition shrink-0 ${
                viewMode === 'matrix'
                  ? 'bg-slate-900 text-white shadow-sm font-black'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              ૨. સમગ્ર માર્ક્સ પત્રક (All Grid)
            </button>
            <button
              type="button"
              onClick={() => setViewMode('class')}
              className={`px-3.5 py-2 rounded-lg transition flex items-center gap-1.5 shrink-0 ${
                viewMode === 'class'
                  ? 'bg-blue-900 text-white shadow-md font-black ring-2 ring-blue-400'
                  : 'bg-amber-400 text-slate-950 font-black hover:bg-amber-500 shadow-sm'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>૩. વર્ગ શિક્ષક મોડ (Class Teacher)</span>
            </button>
          </div>
        </div>

        {/* MODE 1: SECTION TAB MODE */}
        {viewMode === 'section' && (
          <div className="mt-4 space-y-4">
            {/* Section Switcher Tabs */}
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setActiveSection('hajar')}
                className={`flex items-center justify-center gap-2 py-3 px-2 rounded-xl text-xs sm:text-sm font-bold border transition ${
                  activeSection === 'hajar'
                    ? 'bg-blue-600 text-white border-blue-700 shadow-md ring-2 ring-blue-300'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>૧. હાજર (Hajar)</span>
              </button>

              <button
                onClick={() => setActiveSection('mdm')}
                className={`flex items-center justify-center gap-2 py-3 px-2 rounded-xl text-xs sm:text-sm font-bold border transition ${
                  activeSection === 'mdm'
                    ? 'bg-amber-600 text-white border-amber-700 shadow-md ring-2 ring-amber-300'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                <Utensils className="w-4 h-4" />
                <span>૨. મધ્યાહન ભોજન (MDM)</span>
              </button>

              <button
                onClick={() => setActiveSection('alpahar')}
                className={`flex items-center justify-center gap-2 py-3 px-2 rounded-xl text-xs sm:text-sm font-bold border transition ${
                  activeSection === 'alpahar'
                    ? 'bg-emerald-600 text-white border-emerald-700 shadow-md ring-2 ring-emerald-300'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                <Coffee className="w-4 h-4" />
                <span>૩. અલ્પહાર (Alpahar)</span>
              </button>
            </div>

            {/* Section Title Header */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
              <div className="text-sm font-bold text-slate-800 flex items-center gap-2">
                {activeSection === 'hajar' && <Users className="w-4 h-4 text-blue-600" />}
                {activeSection === 'mdm' && <Utensils className="w-4 h-4 text-amber-600" />}
                {activeSection === 'alpahar' && <Coffee className="w-4 h-4 text-emerald-600" />}
                <span>
                  {activeSection === 'hajar' && 'વિભાગ ૧: દૈનિક હાજર વિદ્યાર્થીઓ (કુમાર / કન્યા)'}
                  {activeSection === 'mdm' && 'વિભાગ ૨: મધ્યાહન ભોજન લાભાર્થી (કુમાર / કન્યા)'}
                  {activeSection === 'alpahar' && 'વિભાગ ૩: અલ્પહાર (નાસ્તો) લાભાર્થી (કુમાર / કન્યા)'}
                </span>
              </div>
              <span className="text-xs font-semibold text-slate-500">
                બાલવાટિકા અને ધોરણ ૧ થી ૮ | ST, OBC, SC, અન્ય
              </span>
            </div>

            {/* Category Input Form Table for Active Section */}
            <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-sm">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-slate-800 text-white font-bold text-center border-b border-slate-700">
                    <th className="py-3 px-2 border-r border-slate-700 text-left min-w-[90px]">ધોરણ / વિભાગ</th>
                    
                    {/* ST Header */}
                    <th colSpan={2} className="py-2 px-2 bg-emerald-900/80 border-r border-slate-700 text-emerald-100">
                      S.T. (અનુ. જનજાતિ)
                    </th>
                    {/* OBC Header */}
                    <th colSpan={2} className="py-2 px-2 bg-amber-900/80 border-r border-slate-700 text-amber-100">
                      O.B.C. (સા. શૈ. પછાત)
                    </th>
                    {/* SC Header */}
                    <th colSpan={2} className="py-2 px-2 bg-blue-900/80 border-r border-slate-700 text-blue-100">
                      S.C. (અનુ. જાતિ)
                    </th>
                    {/* OTHER Header */}
                    <th colSpan={2} className="py-2 px-2 bg-slate-700 border-r border-slate-700 text-slate-200">
                      OTHER (અન્ય / સામાન્ય)
                    </th>

                    <th className="py-3 px-3 bg-slate-900 text-amber-300 min-w-[70px]">કુલ</th>
                  </tr>

                  {/* Sub Header for Kumar/Kanya */}
                  <tr className="bg-slate-100 text-slate-700 font-bold text-center border-b border-slate-200 text-[11px]">
                    <th className="py-1.5 px-2 border-r border-slate-200">શ્રેણી</th>
                    <th className="py-1.5 px-1 border-r border-slate-200 text-blue-700">કુમાર</th>
                    <th className="py-1.5 px-1 border-r border-slate-200 text-pink-700">કન્યા</th>
                    <th className="py-1.5 px-1 border-r border-slate-200 text-blue-700">કુમાર</th>
                    <th className="py-1.5 px-1 border-r border-slate-200 text-pink-700">કન્યા</th>
                    <th className="py-1.5 px-1 border-r border-slate-200 text-blue-700">કુમાર</th>
                    <th className="py-1.5 px-1 border-r border-slate-200 text-pink-700">કન્યા</th>
                    <th className="py-1.5 px-1 border-r border-slate-200 text-blue-700">કુમાર</th>
                    <th className="py-1.5 px-1 border-r border-slate-200 text-pink-700">કન્યા</th>
                    <th className="py-1.5 px-2">કુલ</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200 font-medium bg-white">
                  {entry.classList.map((c) => {
                    const sec = c[activeSection];
                    const stK = sec.st?.kumar || 0;
                    const stKn = sec.st?.kanya || 0;
                    const obcK = sec.obc?.kumar || 0;
                    const obcKn = sec.obc?.kanya || 0;
                    const scK = sec.sc?.kumar || 0;
                    const scKn = sec.sc?.kanya || 0;
                    const othK = sec.other?.kumar || 0;
                    const othKn = sec.other?.kanya || 0;

                    const rowTotal = stK + stKn + obcK + obcKn + scK + scKn + othK + othKn;

                    // Enrolled limit check
                    const enrolledObj = schoolMaster.enrollmentList.find((e) => e.std === c.std)?.enrolled;

                    const isLocked7A = c.std === 71 && !isStd7AUnlocked;

                    if (isLocked7A) {
                      return (
                        <tr key={`std-${c.std}`} className="bg-amber-50/70 hover:bg-amber-100/80 transition border-b border-amber-200">
                          <td className="py-2.5 px-3 font-bold text-slate-800 border-r border-slate-200 bg-amber-100/90">
                            <div className="flex items-center gap-1.5 text-amber-950 font-black">
                              <Lock className="w-3.5 h-3.5 text-amber-800 shrink-0" />
                              <span>{getStdLabel(c.std)}</span>
                            </div>
                            <span className="block text-[10px] font-semibold text-amber-800">
                              (લૉક - શિક્ષક લૉગિન)
                            </span>
                          </td>
                          <td colSpan={8} className="p-2 text-center bg-amber-50/90 border-r border-slate-200">
                            <button
                              type="button"
                              onClick={() => setIsLoginModalOpen(true)}
                              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-900 hover:bg-blue-950 text-white text-xs font-bold shadow-md transition transform active:scale-95"
                            >
                              <Lock className="w-4 h-4 text-amber-400 shrink-0" />
                              <span>ધોરણ ૭-અ લૉક છે - અનલોક કરવા લૉગિન કરો (7096737731)</span>
                            </button>
                          </td>
                          <td className="py-2.5 px-3 text-center font-black text-slate-600 bg-amber-100/60 text-sm">
                            {rowTotal}
                          </td>
                        </tr>
                      );
                    }

                    return (
                      <tr key={`std-${c.std}`} className="hover:bg-slate-50 transition">
                        {/* Std Name */}
                        <td className="py-2.5 px-3 font-bold text-slate-800 border-r border-slate-200 bg-slate-50/60">
                          {getStdLabel(c.std)}
                          <span className="block text-[10px] font-normal text-slate-400">
                            {getStdSubLabel(c.std)}
                          </span>
                        </td>

                        {/* ST Kumar */}
                        <td className="p-1 border-r border-slate-200 text-center">
                          <input
                            type="number"
                            min={0}
                            value={stK || ''}
                            onChange={(e) => handleCountChange(c.std, activeSection, 'st', 'kumar', parseInt(e.target.value))}
                            className="w-12 text-center py-1.5 border border-slate-300 rounded font-bold text-blue-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            placeholder="0"
                          />
                        </td>
                        {/* ST Kanya */}
                        <td className="p-1 border-r border-slate-200 text-center">
                          <input
                            type="number"
                            min={0}
                            value={stKn || ''}
                            onChange={(e) => handleCountChange(c.std, activeSection, 'st', 'kanya', parseInt(e.target.value))}
                            className="w-12 text-center py-1.5 border border-slate-300 rounded font-bold text-pink-700 focus:ring-2 focus:ring-pink-500 focus:outline-none"
                            placeholder="0"
                          />
                        </td>

                        {/* OBC Kumar */}
                        <td className="p-1 border-r border-slate-200 text-center">
                          <input
                            type="number"
                            min={0}
                            value={obcK || ''}
                            onChange={(e) => handleCountChange(c.std, activeSection, 'obc', 'kumar', parseInt(e.target.value))}
                            className="w-12 text-center py-1.5 border border-slate-300 rounded font-bold text-blue-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            placeholder="0"
                          />
                        </td>
                        {/* OBC Kanya */}
                        <td className="p-1 border-r border-slate-200 text-center">
                          <input
                            type="number"
                            min={0}
                            value={obcKn || ''}
                            onChange={(e) => handleCountChange(c.std, activeSection, 'obc', 'kanya', parseInt(e.target.value))}
                            className="w-12 text-center py-1.5 border border-slate-300 rounded font-bold text-pink-700 focus:ring-2 focus:ring-pink-500 focus:outline-none"
                            placeholder="0"
                          />
                        </td>

                        {/* SC Kumar */}
                        <td className="p-1 border-r border-slate-200 text-center">
                          <input
                            type="number"
                            min={0}
                            value={scK || ''}
                            onChange={(e) => handleCountChange(c.std, activeSection, 'sc', 'kumar', parseInt(e.target.value))}
                            className="w-12 text-center py-1.5 border border-slate-300 rounded font-bold text-blue-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            placeholder="0"
                          />
                        </td>
                        {/* SC Kanya */}
                        <td className="p-1 border-r border-slate-200 text-center">
                          <input
                            type="number"
                            min={0}
                            value={scKn || ''}
                            onChange={(e) => handleCountChange(c.std, activeSection, 'sc', 'kanya', parseInt(e.target.value))}
                            className="w-12 text-center py-1.5 border border-slate-300 rounded font-bold text-pink-700 focus:ring-2 focus:ring-pink-500 focus:outline-none"
                            placeholder="0"
                          />
                        </td>

                        {/* OTHER Kumar */}
                        <td className="p-1 border-r border-slate-200 text-center">
                          <input
                            type="number"
                            min={0}
                            value={othK || ''}
                            onChange={(e) => handleCountChange(c.std, activeSection, 'other', 'kumar', parseInt(e.target.value))}
                            className="w-12 text-center py-1.5 border border-slate-300 rounded font-bold text-blue-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                            placeholder="0"
                          />
                        </td>
                        {/* OTHER Kanya */}
                        <td className="p-1 border-r border-slate-200 text-center">
                          <input
                            type="number"
                            min={0}
                            value={othKn || ''}
                            onChange={(e) => handleCountChange(c.std, activeSection, 'other', 'kanya', parseInt(e.target.value))}
                            className="w-12 text-center py-1.5 border border-slate-300 rounded font-bold text-pink-700 focus:ring-2 focus:ring-pink-500 focus:outline-none"
                            placeholder="0"
                          />
                        </td>

                        {/* Row Total */}
                        <td className="py-2.5 px-3 text-center font-black text-slate-900 bg-slate-50 text-sm">
                          {rowTotal}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>

                {/* Table Footer Totals */}
                <tfoot>
                  <tr className="bg-slate-900 text-white font-bold text-center border-t-2 border-slate-800 text-xs">
                    <td className="py-3 px-3 text-left text-amber-300">કુલ સરવાળો</td>
                    
                    {/* ST Totals */}
                    <td className="py-3 px-1 text-blue-300">{totals[activeSection].st.kumar}</td>
                    <td className="py-3 px-1 text-pink-300 border-r border-slate-700">{totals[activeSection].st.kanya}</td>

                    {/* OBC Totals */}
                    <td className="py-3 px-1 text-blue-300">{totals[activeSection].obc.kumar}</td>
                    <td className="py-3 px-1 text-pink-300 border-r border-slate-700">{totals[activeSection].obc.kanya}</td>

                    {/* SC Totals */}
                    <td className="py-3 px-1 text-blue-300">{totals[activeSection].sc.kumar}</td>
                    <td className="py-3 px-1 text-pink-300 border-r border-slate-700">{totals[activeSection].sc.kanya}</td>

                    {/* OTHER Totals */}
                    <td className="py-3 px-1 text-blue-300">{totals[activeSection].other.kumar}</td>
                    <td className="py-3 px-1 text-pink-300 border-r border-slate-700">{totals[activeSection].other.kanya}</td>

                    {/* Grand Total */}
                    <td className="py-3 px-3 text-amber-300 text-sm font-black bg-emerald-900">
                      {totals[activeSection].grandTotal}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        )}

        {/* MODE 2: MATRIX MODE (ALL STANDARDS & ALL SECTIONS FULL MATRIX) */}
        {viewMode === 'matrix' && (
          <div className="mt-4 space-y-4">
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 font-medium">
              💡 <strong>માર્ક્સ પત્રક મોડ:</strong> દરેક ધોરણ માટે હાજર, મધ્યાહન ભોજન અને અલ્પહારની વિગત એકસાથે જોઈ તથા ભરી શકાય છે.
            </div>

            <div className="space-y-4">
              {entry.classList.map((c) => {
                const isExpanded = expandedStd === c.std;
                
                // Calculate total for this standard
                const hTot = (c.hajar.st.kumar + c.hajar.st.kanya + c.hajar.obc.kumar + c.hajar.obc.kanya + c.hajar.sc.kumar + c.hajar.sc.kanya + c.hajar.other.kumar + c.hajar.other.kanya);
                const mTot = (c.mdm.st.kumar + c.mdm.st.kanya + c.mdm.obc.kumar + c.mdm.obc.kanya + c.mdm.sc.kumar + c.mdm.sc.kanya + c.mdm.other.kumar + c.mdm.other.kanya);
                const aTot = (c.alpahar.st.kumar + c.alpahar.st.kanya + c.alpahar.obc.kumar + c.alpahar.obc.kanya + c.alpahar.sc.kumar + c.alpahar.sc.kanya + c.alpahar.other.kumar + c.alpahar.other.kanya);

                return (
                  <div key={`matrix-std-${c.std}`} className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                    {/* Standard Header Row */}
                    <div className="p-3 sm:p-4 bg-slate-800 text-white flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="px-2 py-1 rounded-lg bg-amber-400 text-emerald-950 font-bold flex items-center justify-center text-xs">
                          {getStdLabel(c.std, true)}
                        </span>
                        <div>
                          <h4 className="font-bold text-sm sm:text-base text-amber-100">
                            {getStdLabel(c.std)} {getStdSubLabel(c.std)}
                          </h4>
                          <div className="text-xs text-slate-300 flex items-center gap-3 mt-0.5">
                            <span>હાજર: <strong className="text-blue-300">{hTot}</strong></span>
                            <span>MDM: <strong className="text-amber-300">{mTot}</strong></span>
                            <span>અલ્પહાર: <strong className="text-emerald-300">{aTot}</strong></span>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => setExpandedStd(isExpanded ? null : c.std)}
                        className="flex items-center gap-1 text-xs bg-slate-700 hover:bg-slate-600 px-3 py-1.5 rounded-lg text-slate-200 transition"
                      >
                        {isExpanded ? 'સંકેલો' : 'વિગત ભરો'}
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </div>

                    {/* Section Matrix Content */}
                    <div className="p-3 sm:p-4 overflow-x-auto">
                      <table className="w-full text-xs text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-100 text-slate-700 font-bold text-center border-b border-slate-200">
                            <th className="p-2 border-r border-slate-200 text-left">વિભાગ</th>
                            <th colSpan={2} className="p-1 bg-emerald-100/60 text-emerald-900 border-r border-slate-200">ST (અનુ. જનજાતિ)</th>
                            <th colSpan={2} className="p-1 bg-amber-100/60 text-amber-900 border-r border-slate-200">OBC (સા. શૈ. પછાત)</th>
                            <th colSpan={2} className="p-1 bg-blue-100/60 text-blue-900 border-r border-slate-200">SC (અનુ. જાતિ)</th>
                            <th colSpan={2} className="p-1 bg-slate-200 text-slate-800 border-r border-slate-200">OTHER (અન્ય)</th>
                            <th className="p-2 bg-slate-800 text-amber-300">કુલ</th>
                          </tr>
                          <tr className="bg-slate-50 text-slate-600 font-bold text-center border-b border-slate-200 text-[11px]">
                            <th className="p-1 border-r border-slate-200">ગણતરી</th>
                            <th className="p-1 border-r border-slate-200 text-blue-700">કુમાર</th>
                            <th className="p-1 border-r border-slate-200 text-pink-700">કન્યા</th>
                            <th className="p-1 border-r border-slate-200 text-blue-700">કુમાર</th>
                            <th className="p-1 border-r border-slate-200 text-pink-700">કન્યા</th>
                            <th className="p-1 border-r border-slate-200 text-blue-700">કુમાર</th>
                            <th className="p-1 border-r border-slate-200 text-pink-700">કન્યા</th>
                            <th className="p-1 border-r border-slate-200 text-blue-700">કુમાર</th>
                            <th className="p-1 border-r border-slate-200 text-pink-700">કન્યા</th>
                            <th className="p-1">કુલ</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 font-medium">
                          
                          {/* 1. HAJAR ROW */}
                          <tr className="hover:bg-blue-50/40">
                            <td className="p-2 font-bold text-blue-900 border-r border-slate-200 bg-blue-50/50">
                              ૧. હાજર (Hajar)
                            </td>
                            {(['st', 'obc', 'sc', 'other'] as CategoryKey[]).map((cat) => (
                              <React.Fragment key={`hajar-${cat}`}>
                                <td className="p-1 text-center border-r border-slate-200">
                                  <input
                                    type="number"
                                    min={0}
                                    value={c.hajar[cat]?.kumar || ''}
                                    onChange={(e) => handleCountChange(c.std, 'hajar', cat, 'kumar', parseInt(e.target.value))}
                                    className="w-10 text-center py-1 border border-slate-300 rounded font-bold text-blue-800"
                                  />
                                </td>
                                <td className="p-1 text-center border-r border-slate-200">
                                  <input
                                    type="number"
                                    min={0}
                                    value={c.hajar[cat]?.kanya || ''}
                                    onChange={(e) => handleCountChange(c.std, 'hajar', cat, 'kanya', parseInt(e.target.value))}
                                    className="w-10 text-center py-1 border border-slate-300 rounded font-bold text-pink-700"
                                  />
                                </td>
                              </React.Fragment>
                            ))}
                            <td className="p-2 text-center font-bold text-blue-900 bg-blue-50">{hTot}</td>
                          </tr>

                          {/* 2. MDM ROW */}
                          <tr className="hover:bg-amber-50/40">
                            <td className="p-2 font-bold text-amber-900 border-r border-slate-200 bg-amber-50/50">
                              ૨. ભોજન (MDM)
                            </td>
                            {(['st', 'obc', 'sc', 'other'] as CategoryKey[]).map((cat) => (
                              <React.Fragment key={`mdm-${cat}`}>
                                <td className="p-1 text-center border-r border-slate-200">
                                  <input
                                    type="number"
                                    min={0}
                                    value={c.mdm[cat]?.kumar || ''}
                                    onChange={(e) => handleCountChange(c.std, 'mdm', cat, 'kumar', parseInt(e.target.value))}
                                    className="w-10 text-center py-1 border border-slate-300 rounded font-bold text-blue-800"
                                  />
                                </td>
                                <td className="p-1 text-center border-r border-slate-200">
                                  <input
                                    type="number"
                                    min={0}
                                    value={c.mdm[cat]?.kanya || ''}
                                    onChange={(e) => handleCountChange(c.std, 'mdm', cat, 'kanya', parseInt(e.target.value))}
                                    className="w-10 text-center py-1 border border-slate-300 rounded font-bold text-pink-700"
                                  />
                                </td>
                              </React.Fragment>
                            ))}
                            <td className="p-2 text-center font-bold text-amber-900 bg-amber-50">{mTot}</td>
                          </tr>

                          {/* 3. ALPAHAR ROW */}
                          <tr className="hover:bg-emerald-50/40">
                            <td className="p-2 font-bold text-emerald-900 border-r border-slate-200 bg-emerald-50/50">
                              ૩. અલ્પહાર (Alpahar)
                            </td>
                            {(['st', 'obc', 'sc', 'other'] as CategoryKey[]).map((cat) => (
                              <React.Fragment key={`alpahar-${cat}`}>
                                <td className="p-1 text-center border-r border-slate-200">
                                  <input
                                    type="number"
                                    min={0}
                                    value={c.alpahar[cat]?.kumar || ''}
                                    onChange={(e) => handleCountChange(c.std, 'alpahar', cat, 'kumar', parseInt(e.target.value))}
                                    className="w-10 text-center py-1 border border-slate-300 rounded font-bold text-blue-800"
                                  />
                                </td>
                                <td className="p-1 text-center border-r border-slate-200">
                                  <input
                                    type="number"
                                    min={0}
                                    value={c.alpahar[cat]?.kanya || ''}
                                    onChange={(e) => handleCountChange(c.std, 'alpahar', cat, 'kanya', parseInt(e.target.value))}
                                    className="w-10 text-center py-1 border border-slate-300 rounded font-bold text-pink-700"
                                  />
                                </td>
                              </React.Fragment>
                            ))}
                            <td className="p-2 text-center font-bold text-emerald-900 bg-emerald-50">{aTot}</td>
                          </tr>

                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* MODE 3: SINGLE CLASS FOCUS MODE (વર્ગ શિક્ષક મોડ) */}
        {viewMode === 'class' && (
          <div className="mt-4 space-y-5">
            {/* Class Teacher Header Banner */}
            <div className="p-4 bg-blue-900 text-white rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-md border-2 border-blue-700">
              <div>
                <div className="flex items-center gap-2">
                  <span className="bg-amber-400 text-slate-950 text-xs px-2.5 py-0.5 rounded-md font-black uppercase tracking-wider">
                    વર્ગ શિક્ષક મોડ
                  </span>
                  <span className="text-xs text-blue-200 font-bold uppercase tracking-widest">
                    CLASS TEACHER ENTRY MODE
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-black mt-1">
                  તમારા ધોરણની હાજરી, મધ્યાહન ભોજન અને નાસ્તાની વિગત ભરો
                </h3>
              </div>
              <div className="text-xs font-bold bg-blue-950/80 px-3 py-2 rounded-xl border border-blue-800 text-blue-100 shrink-0">
                દરેક શિક્ષક પોતાના જ વર્ગના આંકડા સરળતાથી ઉમેરી શકે છે.
              </div>
            </div>

            {/* Standard Selector Tabs with Live Totals */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none snap-x whitespace-nowrap">
              {entry.classList.map((c) => {
                const s = c.std;
                const isLockedTab = s === 71 && !isStd7AUnlocked;
                const classHajarTotal = summarizeCategoryGender(c.hajar).grandTotal;
                
                return (
                  <button
                    key={`std-btn-${s}`}
                    onClick={() => setActiveStd(s)}
                    className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-black border-2 transition-all shadow-sm shrink-0 ${
                      activeStd === s
                        ? 'bg-blue-900 text-white border-blue-600 shadow-md ring-2 ring-blue-400 scale-[1.02]'
                        : isLockedTab
                        ? 'bg-amber-50 text-amber-950 border-amber-300 hover:bg-amber-100'
                        : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-300'
                    }`}
                  >
                    <span>{getStdLabel(s)}</span>
                    {isLockedTab ? (
                      <span className="px-1.5 py-0.5 rounded-md bg-amber-400 text-slate-950 text-[10px] font-bold flex items-center gap-0.5">
                        <Lock className="w-3 h-3 text-slate-950" />
                        <span>લૉક</span>
                      </span>
                    ) : (
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-black ${
                        activeStd === s ? 'bg-amber-400 text-slate-950' : 'bg-slate-200 text-slate-700'
                      }`}>
                        {classHajarTotal}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Selected Class Focus Card */}
            {(() => {
              const classData = entry.classList.find((c) => c.std === activeStd);
              const masterData = schoolMaster.enrollmentList.find((cl) => cl.std === activeStd);
              if (!classData) return null;

              if (activeStd === 71 && !isStd7AUnlocked) {
                return (
                  <div className="bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 border-2 border-amber-400 rounded-3xl p-8 text-center text-white space-y-5 shadow-xl">
                    <div className="w-16 h-16 bg-amber-400 text-slate-950 rounded-2xl flex items-center justify-center mx-auto shadow-lg text-2xl">
                      <Lock className="w-8 h-8" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-black text-amber-300">
                        ધોરણ ૭-અ (Std 7-A) વર્ગ લૉક થયેલ છે 🔒
                      </h3>
                      <p className="text-sm text-blue-200 max-w-md mx-auto mt-2 font-medium">
                        ધોરણ ૭-અ ના શિક્ષકે હાજરી, મધ્યાહન ભોજન તથા નાસ્તાના આંકડા ઉમેરવા માટે પોતાનો મોબાઈલ નંબર <strong>7096737731</strong> આઈડી અને પાસવર્ડ તરીકે દાખલ કરવાનો રહેશે.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsLoginModalOpen(true)}
                      className="px-6 py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black rounded-2xl text-sm uppercase tracking-wider shadow-xl inline-flex items-center gap-2 transform transition hover:scale-105"
                    >
                      <Unlock className="w-5 h-5 text-slate-950" />
                      <span>ધોરણ ૭-અ શિક્ષક લૉગિન કરો (૭૦૯૬૭૩૭૭૩૧)</span>
                    </button>
                  </div>
                );
              }

              const classEnrolledTot = masterData ? summarizeCategoryGender(masterData.enrolled).grandTotal : 0;
              const classHajarTot = summarizeCategoryGender(classData.hajar).grandTotal;
              const classMdmTot = summarizeCategoryGender(classData.mdm).grandTotal;
              const classAlpaharTot = summarizeCategoryGender(classData.alpahar).grandTotal;

              return (
                <div className="bg-slate-50 border-2 border-slate-300 rounded-3xl p-5 sm:p-6 space-y-6 shadow-lg">
                  {/* Class Header & Quick Batch Controls */}
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b-2 border-slate-200">
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="px-3 py-1.5 rounded-2xl bg-blue-900 text-white font-black flex items-center justify-center text-sm shadow-md">
                          {getStdLabel(activeStd, true)}
                        </span>
                        <div>
                          <h3 className="text-xl font-black text-slate-900">
                            {getStdLabel(activeStd)} (Class Teacher Dashboard)
                          </h3>
                          <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-slate-600 mt-0.5">
                            <span>નોંધાયેલ કુલ: <strong className="text-slate-900">{classEnrolledTot}</strong></span>
                            <span>| હાજર: <strong className="text-blue-700">{classHajarTot}</strong></span>
                            <span>| મધ્યાહન ભોજન: <strong className="text-amber-700">{classMdmTot}</strong></span>
                            <span>| અલ્પહાર: <strong className="text-emerald-700">{classAlpaharTot}</strong></span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Class Specific Quick Buttons */}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => fillClassFullEnrollment(activeStd)}
                        className="px-3 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-md transition flex items-center gap-1.5"
                        title="આ ધોરણના તમામ બાળકોને હાજર અને લાભાર્થી કરો"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                        <span>૧૦૦% હાજરી સેટ કરો</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => copyClassHajarToLabharthi(activeStd)}
                        className="px-3 py-2 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-md transition flex items-center gap-1.5"
                        title="હાજરી મુજબ ભોજન અને નાસ્તો સેટ કરો"
                      >
                        <Copy className="w-4 h-4" />
                        <span>હાજરી = ભોજન = નાસ્તો</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => resetClassCounts(activeStd)}
                        className="px-3 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl text-xs font-black uppercase tracking-wider border border-slate-300 transition"
                        title="આ ધોરણના આંકડા ૦ કરો"
                      >
                        રીસેટ
                      </button>
                    </div>
                  </div>

                  {/* 3 Section Cards (Hajar, MDM, Alpahar) */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    
                    {/* 1. Hajar Card */}
                    <div className="p-5 bg-blue-900 text-white rounded-2xl border-2 border-blue-700 space-y-4 shadow-md">
                      <div className="flex items-center justify-between">
                        <h4 className="font-black text-base text-white flex items-center gap-2">
                          <Users className="w-5 h-5 text-blue-300" />
                          ૧. હાજર સંખ્યા (Attendance)
                        </h4>
                        <span className="text-lg font-black bg-blue-800 text-blue-100 px-3 py-0.5 rounded-full border border-blue-600">
                          {classHajarTot}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-xs">
                        {(['st', 'obc', 'sc', 'other'] as CategoryKey[]).map((cat) => (
                          <div key={`focus-hajar-${cat}`} className="p-3 bg-white text-slate-900 rounded-xl border-2 border-blue-200 space-y-1.5 shadow-sm">
                            <span className="font-black uppercase text-blue-950 text-xs block border-b border-slate-200 pb-1">
                              {cat === 'st' ? 'ST' : cat === 'obc' ? 'OBC' : cat === 'sc' ? 'SC' : 'General / અન્ય'}
                            </span>
                            <div className="grid grid-cols-2 gap-1.5 pt-1">
                              <div>
                                <label className="text-[10px] font-black text-blue-800 uppercase block">કુમાર</label>
                                <input
                                  type="number"
                                  min="0"
                                  value={classData.hajar[cat]?.kumar || ''}
                                  onChange={(e) => handleCountChange(activeStd, 'hajar', cat, 'kumar', parseInt(e.target.value))}
                                  className="w-full text-center border-2 border-blue-300 rounded-lg py-1 text-sm font-bold text-blue-950 bg-blue-50 focus:bg-white focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="text-[10px] font-black text-pink-700 uppercase block">કન્યા</label>
                                <input
                                  type="number"
                                  min="0"
                                  value={classData.hajar[cat]?.kanya || ''}
                                  onChange={(e) => handleCountChange(activeStd, 'hajar', cat, 'kanya', parseInt(e.target.value))}
                                  className="w-full text-center border-2 border-pink-300 rounded-lg py-1 text-sm font-bold text-pink-950 bg-pink-50 focus:bg-white focus:outline-none"
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* 2. MDM Card */}
                    <div className="p-5 bg-emerald-800 text-white rounded-2xl border-2 border-emerald-600 space-y-4 shadow-md">
                      <div className="flex items-center justify-between">
                        <h4 className="font-black text-base text-white flex items-center gap-2">
                          <Utensils className="w-5 h-5 text-emerald-200" />
                          ૨. મધ્યાહન ભોજન (Midday Meal)
                        </h4>
                        <span className="text-lg font-black bg-emerald-900 text-emerald-100 px-3 py-0.5 rounded-full border border-emerald-700">
                          {classMdmTot}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-xs">
                        {(['st', 'obc', 'sc', 'other'] as CategoryKey[]).map((cat) => (
                          <div key={`focus-mdm-${cat}`} className="p-3 bg-white text-slate-900 rounded-xl border-2 border-emerald-200 space-y-1.5 shadow-sm">
                            <span className="font-black uppercase text-emerald-950 text-xs block border-b border-slate-200 pb-1">
                              {cat === 'st' ? 'ST' : cat === 'obc' ? 'OBC' : cat === 'sc' ? 'SC' : 'General / અન્ય'}
                            </span>
                            <div className="grid grid-cols-2 gap-1.5 pt-1">
                              <div>
                                <label className="text-[10px] font-black text-emerald-800 uppercase block">કુમાર</label>
                                <input
                                  type="number"
                                  min="0"
                                  value={classData.mdm[cat]?.kumar || ''}
                                  onChange={(e) => handleCountChange(activeStd, 'mdm', cat, 'kumar', parseInt(e.target.value))}
                                  className="w-full text-center border-2 border-emerald-300 rounded-lg py-1 text-sm font-bold text-emerald-950 bg-emerald-50 focus:bg-white focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="text-[10px] font-black text-pink-700 uppercase block">કન્યા</label>
                                <input
                                  type="number"
                                  min="0"
                                  value={classData.mdm[cat]?.kanya || ''}
                                  onChange={(e) => handleCountChange(activeStd, 'mdm', cat, 'kanya', parseInt(e.target.value))}
                                  className="w-full text-center border-2 border-pink-300 rounded-lg py-1 text-sm font-bold text-pink-950 bg-pink-50 focus:bg-white focus:outline-none"
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* 3. Alpahar Card */}
                    <div className="p-5 bg-amber-700 text-white rounded-2xl border-2 border-amber-600 space-y-4 shadow-md">
                      <div className="flex items-center justify-between">
                        <h4 className="font-black text-base text-white flex items-center gap-2">
                          <Coffee className="w-5 h-5 text-amber-200" />
                          ૩. અલ્પહાર / નાસ્તો (Snacks)
                        </h4>
                        <span className="text-lg font-black bg-amber-900 text-amber-100 px-3 py-0.5 rounded-full border border-amber-800">
                          {classAlpaharTot}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-xs">
                        {(['st', 'obc', 'sc', 'other'] as CategoryKey[]).map((cat) => (
                          <div key={`focus-alpahar-${cat}`} className="p-3 bg-white text-slate-900 rounded-xl border-2 border-amber-200 space-y-1.5 shadow-sm">
                            <span className="font-black uppercase text-amber-950 text-xs block border-b border-slate-200 pb-1">
                              {cat === 'st' ? 'ST' : cat === 'obc' ? 'OBC' : cat === 'sc' ? 'SC' : 'General / અન્ય'}
                            </span>
                            <div className="grid grid-cols-2 gap-1.5 pt-1">
                              <div>
                                <label className="text-[10px] font-black text-amber-900 uppercase block">કુમાર</label>
                                <input
                                  type="number"
                                  min="0"
                                  value={classData.alpahar[cat]?.kumar || ''}
                                  onChange={(e) => handleCountChange(activeStd, 'alpahar', cat, 'kumar', parseInt(e.target.value))}
                                  className="w-full text-center border-2 border-amber-300 rounded-lg py-1 text-sm font-bold text-amber-950 bg-amber-50 focus:bg-white focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="text-[10px] font-black text-pink-700 uppercase block">કન્યા</label>
                                <input
                                  type="number"
                                  min="0"
                                  value={classData.alpahar[cat]?.kanya || ''}
                                  onChange={(e) => handleCountChange(activeStd, 'alpahar', cat, 'kanya', parseInt(e.target.value))}
                                  className="w-full text-center border-2 border-pink-300 rounded-lg py-1 text-sm font-bold text-pink-950 bg-pink-50 focus:bg-white focus:outline-none"
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                </div>
              );
            })()}
          </div>
        )}

      </div>

      {/* Remarks & Supervisor Notes Input */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6 space-y-3">
        <label className="block text-sm font-bold text-slate-800">
          દૈનિક નોંધ / રીમાર્કસ (જરૂરી હોય તો દર્શાવો):
        </label>
        <textarea
          rows={2}
          value={entry.notes || ''}
          onChange={(e) => onChange({ ...entry, notes: e.target.value })}
          placeholder="ઉદાહરણ: ભોજન સમયસર પીરસાયેલ છે. રસોઈ ઘર સ્વચ્છ રાખવામાં આવેલ છે."
          className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
      </div>

      {/* Prominent Bottom Submit Button */}
      <div className="pt-2 space-y-3">
        <button
          type="button"
          onClick={() => {
            if (onSubmit) {
              onSubmit();
            } else {
              onChange(entry);
            }
            setSubmittedMessage(true);
            setTimeout(() => setSubmittedMessage(false), 4000);
          }}
          className="w-full bg-slate-900 hover:bg-black text-white font-bold py-3.5 sm:py-4 px-5 rounded-2xl text-base sm:text-lg uppercase tracking-wider shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2.5 border-2 border-slate-800 active:scale-[0.99]"
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>આજના ડેટા સબમિટ કરો (Submit Today's Data)</span>
        </button>

        {submittedMessage && (
          <div className="p-3 bg-emerald-600 text-white border border-emerald-500 rounded-xl font-bold text-center text-sm sm:text-base shadow-md animate-fade-in flex items-center justify-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-amber-300" />
            <span>આજના ડેટા સફળતાપૂર્વક સબમિટ અને સેવ થઈ ગયા છે!</span>
          </div>
        )}
      </div>

      {/* Std 7-A Teacher Login Modal */}
      <Std7ALoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onSuccess={() => setIsStd7AUnlocked(true)}
      />

    </div>
  );
};
