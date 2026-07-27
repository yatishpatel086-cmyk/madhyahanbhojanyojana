import React, { useState } from 'react';
import { DailyMDMEntry, SchoolMasterData } from '../types';
import { calculateEntryTotals, calculateGrainConsumption } from '../utils/calculations';
import { triggerPrint } from '../utils/printHelper';
import { Calendar, BarChart3, Utensils, Coffee, Wheat, Printer, Sparkles, AlertCircle } from 'lucide-react';

interface MonthlyReportViewProps {
  entries: Record<string, DailyMDMEntry>;
  schoolMaster: SchoolMasterData;
  onOpenAiModal: () => void;
}

export const MonthlyReportView: React.FC<MonthlyReportViewProps> = ({
  entries,
  schoolMaster,
  onOpenAiModal,
}) => {
  const currentDate = new Date();
  const [selectedYear, setSelectedYear] = useState<number>(currentDate.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<number>(currentDate.getMonth() + 1); // 1-12

  const monthNamesGuj = [
    'જાન્યુઆરી', 'ફેબ્રુઆરી', 'માર્ચ', 'એપ્રિલ', 'મે', 'જૂન',
    'જુલાઈ', 'ઓગસ્ટ', 'સપ્ટેમ્બર', 'ઓક્ટોબર', 'નવેમ્બર', 'ડિસેમ્બર'
  ];

  // Filter entries for selected month and year
  const filteredEntries = (Object.values(entries) as DailyMDMEntry[]).filter((entry) => {
    if (!entry.date) return false;
    const [y, m] = entry.date.split('-').map(Number);
    return y === selectedYear && m === selectedMonth;
  }).sort((a, b) => a.date.localeCompare(b.date));

  // Compute Aggregated Monthly Stats
  let totalWorkingDays = 0;
  let totalHajarServed = 0;
  let totalMdmServed = 0;
  let totalAlpaharServed = 0;

  let monthST = 0;
  let monthOBC = 0;
  let monthSC = 0;
  let monthOther = 0;

  let totalWheatKg = 0;
  let totalRiceKg = 0;
  let totalDalKg = 0;
  let totalOilKg = 0;

  filteredEntries.forEach((entry) => {
    if (entry.isHoliday) return;
    totalWorkingDays++;

    const totals = calculateEntryTotals(entry);
    const grains = calculateGrainConsumption(entry);

    totalHajarServed += totals.hajar.grandTotal;
    totalMdmServed += totals.mdm.grandTotal;
    totalAlpaharServed += totals.alpahar.grandTotal;

    monthST += totals.mdm.totalST;
    monthOBC += totals.mdm.totalOBC;
    monthSC += totals.mdm.totalSC;
    monthOther += totals.mdm.totalOther;

    totalWheatKg += grains.wheatKg;
    totalRiceKg += grains.riceKg;
    totalDalKg += grains.dalKg;
    totalOilKg += grains.oilKg;
  });

  const avgAttendance = totalWorkingDays > 0 ? Math.round(totalHajarServed / totalWorkingDays) : 0;
  const avgMdm = totalWorkingDays > 0 ? Math.round(totalMdmServed / totalWorkingDays) : 0;

  return (
    <div className="space-y-6">
      
      {/* Month & Year Selection Header (Hidden during Print) */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-emerald-700" />
            <span>માસિક અહેવાલ અને પત્રક (Monthly Summary)</span>
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            {schoolMaster.schoolName} - {monthNamesGuj[selectedMonth - 1]} {selectedYear}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Month Selector */}
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="px-3.5 py-2.5 bg-slate-100 font-bold border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
          >
            {monthNamesGuj.map((m, idx) => (
              <option key={`m-${idx + 1}`} value={idx + 1}>
                {m}
              </option>
            ))}
          </select>

          {/* Year Selector */}
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="px-3.5 py-2.5 bg-slate-100 font-bold border border-slate-300 rounded-xl text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
          >
            {[2025, 2026, 2027].map((y) => (
              <option key={`y-${y}`} value={y}>
                {y}
              </option>
            ))}
          </select>

          {/* Dedicated Print Button */}
          <button
            onClick={() => triggerPrint('printable-monthly-report')}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs sm:text-sm transition shadow-md"
          >
            <Printer className="w-4 h-4" />
            <span>પ્રિન્ટ / PDF સેવ કરો</span>
          </button>
        </div>
      </div>

      <div id="printable-monthly-report" className="space-y-6">
        {/* Official Printable Header for Monthly Report (Visible in Print View) */}
        <div className="hidden print:block text-center border-b-2 border-slate-900 pb-4 space-y-1 mb-4">
          <p className="text-xs font-bold text-slate-600 uppercase tracking-widest">
            ગુજરાત સરકાર - શિક્ષણ વિભાગ | PM POSHAN મધ્યાહન ભોજન માસિક પત્રક
          </p>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight font-serif">
            {schoolMaster.schoolName}
          </h1>
          <p className="text-xs font-semibold text-slate-700">
            તાલુકો: {schoolMaster.blockName} | સી.આર.સી.: {schoolMaster.clusterName} | UDISE Code: {schoolMaster.udiseCode}
          </p>
          <p className="text-sm font-black text-emerald-900 mt-2">
            માસિક પત્રક - {monthNamesGuj[selectedMonth - 1]} {selectedYear}
          </p>
        </div>
      </div>

      {/* KPI Cards Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase">કુલ શૈક્ષણિક દિવસો</span>
          <p className="text-2xl font-black text-slate-800">{totalWorkingDays} <span className="text-xs font-normal text-slate-500">દિવસે</span></p>
          <span className="text-[11px] text-emerald-700 font-medium">સરેરાશ હાજરી: {avgAttendance}/દિન</span>
        </div>

        <div className="bg-amber-50/80 p-4 rounded-2xl border border-amber-200 shadow-sm space-y-1">
          <span className="text-xs font-bold text-amber-900 uppercase">કુલ ભોજન (MDM) સંખ્યા</span>
          <p className="text-2xl font-black text-amber-950">{totalMdmServed.toLocaleString('gu-IN')}</p>
          <span className="text-[11px] text-amber-800 font-medium">સરેરાશ ભોજન: {avgMdm}/દિન</span>
        </div>

        <div className="bg-emerald-50/80 p-4 rounded-2xl border border-emerald-200 shadow-sm space-y-1">
          <span className="text-xs font-bold text-emerald-900 uppercase">કુલ અલ્પહાર (નાસ્તો)</span>
          <p className="text-2xl font-black text-emerald-950">{totalAlpaharServed.toLocaleString('gu-IN')}</p>
          <span className="text-[11px] text-emerald-800 font-medium">લાભાર્થી બાળકો</span>
        </div>

        <div className="bg-blue-50/80 p-4 rounded-2xl border border-blue-200 shadow-sm space-y-1">
          <span className="text-xs font-bold text-blue-900 uppercase">કુલ અનાજ વપરાશ</span>
          <p className="text-2xl font-black text-blue-950">{(totalWheatKg + totalRiceKg).toFixed(1)} <span className="text-xs font-normal text-blue-800">કિ.ગ્રા.</span></p>
          <span className="text-[11px] text-blue-800 font-medium">ઘઉં: {totalWheatKg.toFixed(1)}kg | ચોખા: {totalRiceKg.toFixed(1)}kg</span>
        </div>
      </div>

      {/* Category Breakdown Table for the Month */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6 space-y-4">
        <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2">
          માસિક કેટેગરી વાઈઝ મધ્યાહન ભોજન વિગત:
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 font-bold">
            <span className="text-emerald-800 block">S.T. (અનુ. જનજાતિ)</span>
            <span className="text-lg text-emerald-950 font-black">{monthST}</span>
          </div>
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 font-bold">
            <span className="text-amber-800 block">O.B.C. (સા. શૈ. પછાત)</span>
            <span className="text-lg text-amber-950 font-black">{monthOBC}</span>
          </div>
          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 font-bold">
            <span className="text-blue-800 block">S.C. (અનુ. જાતિ)</span>
            <span className="text-lg text-blue-950 font-black">{monthSC}</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-100 border border-slate-200 font-bold">
            <span className="text-slate-700 block">OTHER (અન્ય)</span>
            <span className="text-lg text-slate-900 font-black">{monthOther}</span>
          </div>
        </div>
      </div>

      {/* Daily Log Entries Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 font-bold text-sm text-slate-800 flex items-center justify-between">
          <span>દૈનિક નોંધણી રજિસ્ટર લોગ ({filteredEntries.length} નોંધાયેલ દિવસો)</span>
          <span className="text-xs text-slate-500 font-normal">Month: {monthNamesGuj[selectedMonth - 1]}</span>
        </div>

        {filteredEntries.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm flex flex-col items-center justify-center gap-2">
            <AlertCircle className="w-8 h-8 text-slate-400" />
            <p>આ મહિના માટે કોઈ નોંધણી મળેલી નથી.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-slate-800 text-white font-bold text-center">
                  <th className="p-2.5 text-left border-r border-slate-700">તારીખ</th>
                  <th className="p-2.5 border-r border-slate-700">સ્થિતિ</th>
                  <th className="p-2.5 border-r border-slate-700">હાજર</th>
                  <th className="p-2.5 border-r border-slate-700">MDM ભોજન</th>
                  <th className="p-2.5 border-r border-slate-700">અલ્પહાર</th>
                  <th className="p-2.5 border-r border-slate-700 text-left">મેનુ</th>
                  <th className="p-2.5 text-left">નોંધ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-medium">
                {filteredEntries.map((e) => {
                  const totals = calculateEntryTotals(e);
                  return (
                    <tr key={`log-${e.date}`} className="hover:bg-slate-50">
                      <td className="p-2.5 font-bold text-slate-800 border-r border-slate-200">
                        {e.date}
                      </td>
                      <td className="p-2.5 text-center border-r border-slate-200">
                        {e.isHoliday ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] bg-red-100 text-red-800 font-bold">
                            રજા ({e.holidayReason || 'Holiday'})
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-100 text-emerald-800 font-bold">
                            ચાલુ
                          </span>
                        )}
                      </td>
                      <td className="p-2.5 text-center font-bold text-blue-800 border-r border-slate-200">
                        {e.isHoliday ? '-' : totals.hajar.grandTotal}
                      </td>
                      <td className="p-2.5 text-center font-bold text-amber-800 border-r border-slate-200">
                        {e.isHoliday ? '-' : totals.mdm.grandTotal}
                      </td>
                      <td className="p-2.5 text-center font-bold text-emerald-800 border-r border-slate-200">
                        {e.isHoliday ? '-' : totals.alpahar.grandTotal}
                      </td>
                      <td className="p-2.5 border-r border-slate-200 text-slate-700 truncate max-w-[150px]">
                        {e.menuItemServed || '-'}
                      </td>
                      <td className="p-2.5 text-slate-500 truncate max-w-[150px]">
                        {e.notes || '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Signature Columns for Monthly Print Report */}
      <div className="hidden print:grid grid-cols-3 text-center text-xs font-bold text-slate-800 pt-12 border-t border-slate-400 mt-8">
        <div>
          <p className="border-t border-slate-400 pt-2">{schoolMaster.cookName || 'રસોઈયા / સંચાલકશ્રીની સહી'}</p>
        </div>
        <div>
          <p className="border-t border-slate-400 pt-2">{schoolMaster.mdmInchargeName || 'એમ.ડી.એમ. ઇનચાર્જ શિક્ષક'}</p>
        </div>
        <div>
          <p className="border-t border-slate-400 pt-2">{schoolMaster.headmasterName || 'આચાર્યશ્રીની સહી તથા સિક્કો'}</p>
        </div>
      </div>

    </div>
  );
};
