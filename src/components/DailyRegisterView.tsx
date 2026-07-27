import React from 'react';
import { DailyMDMEntry, SchoolMasterData, CategoryKey } from '../types';
import { calculateEntryTotals, calculateGrainConsumption, getStdLabel } from '../utils/calculations';
import { triggerPrint } from '../utils/printHelper';
import { Printer, Download, Utensils, Calendar } from 'lucide-react';

interface DailyRegisterViewProps {
  entry: DailyMDMEntry;
  schoolMaster: SchoolMasterData;
}

export const DailyRegisterView: React.FC<DailyRegisterViewProps> = ({ entry, schoolMaster }) => {
  const totals = calculateEntryTotals(entry);
  const grain = calculateGrainConsumption(entry);

  const dateObj = new Date(entry.date);
  const dateFormatted = dateObj.toLocaleDateString('gu-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const handlePrint = () => {
    triggerPrint('printable-daily-register');
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h2 className="text-xl font-bold text-slate-800">આજનું દૈનિક હાજરી અને મધ્યાહન ભોજન પત્રક</h2>
          <p className="text-xs text-slate-500 font-medium">{dateFormatted}</p>
        </div>
        <button
          onClick={handlePrint}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-sm shadow-md transition"
        >
          <Printer className="w-4 h-4" />
          <span>પ્રિન્ટ / PDF સેવ કરો</span>
        </button>
      </div>

      {/* Printable Sheet Area */}
      <div id="printable-daily-register" className="bg-white rounded-2xl shadow-md border border-slate-200 p-6 sm:p-8 space-y-6 print:p-0 print:border-none print:shadow-none print:rounded-none">
        
        {/* Official Header */}
        <div className="text-center border-b-2 border-slate-900 pb-4 space-y-1">
          <p className="text-xs font-bold text-slate-600 uppercase tracking-widest">
            ગુજરાત સરકાર - શિક્ષણ વિભાગ | PM POSHAN મધ્યાહન ભોજન યોજના
          </p>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight font-serif">
            {schoolMaster.schoolName}
          </h1>
          <p className="text-xs font-semibold text-slate-700">
            તાલુકો: {schoolMaster.blockName} | સી.આર.સી.: {schoolMaster.clusterName} | UDISE Code: {schoolMaster.udiseCode}
          </p>
          <div className="mt-3 flex items-center justify-between border-t border-slate-300 pt-2 text-xs font-bold text-slate-800">
            <span>તારીખ: <strong className="text-emerald-900">{entry.date} ({dateFormatted})</strong></span>
            <span>મેનુ: <strong>{entry.menuItemServed || 'મિશ્ર દાળ-ભાત / શાકભાજી'}</strong></span>
            <span>અલ્પહાર: <strong>{entry.alpaharServedItem || 'નાસ્તો'}</strong></span>
          </div>
        </div>

        {/* Entry Register Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-2 border-slate-900 border-collapse text-center">
            <thead>
              <tr className="bg-slate-100 font-bold border-b-2 border-slate-900">
                <th rowSpan={2} className="p-2 border-r border-slate-900 text-left min-w-[70px]">ધોરણ</th>
                
                {/* 1. HAJAR COLUMNS */}
                <th colSpan={4} className="p-1 border-r border-slate-900 bg-blue-50/80 text-blue-950">
                  ૧. શાળા હાજર સંખ્યા (Hajar)
                </th>

                {/* 2. MDM COLUMNS */}
                <th colSpan={4} className="p-1 border-r border-slate-900 bg-amber-50/80 text-amber-950">
                  ૨. મધ્યાહન ભોજન લાભાર્થી (MDM)
                </th>

                {/* 3. ALPAHAR COLUMNS */}
                <th colSpan={4} className="p-1 border-r border-slate-900 bg-emerald-50/80 text-emerald-950">
                  ૩. અલ્પહાર લાભાર્થી (Alpahar)
                </th>

                <th rowSpan={2} className="p-2 bg-slate-200 text-slate-900 min-w-[60px]">
                  કુલ ભોજન
                </th>
              </tr>

              {/* Category sub-headers */}
              <tr className="bg-slate-50 font-bold border-b-2 border-slate-900 text-[11px]">
                {/* Hajar */}
                <th className="p-1 border-r border-slate-300">ST</th>
                <th className="p-1 border-r border-slate-300">OBC</th>
                <th className="p-1 border-r border-slate-300">SC</th>
                <th className="p-1 border-r border-slate-900">OTH</th>

                {/* MDM */}
                <th className="p-1 border-r border-slate-300">ST</th>
                <th className="p-1 border-r border-slate-300">OBC</th>
                <th className="p-1 border-r border-slate-300">SC</th>
                <th className="p-1 border-r border-slate-900">OTH</th>

                {/* Alpahar */}
                <th className="p-1 border-r border-slate-300">ST</th>
                <th className="p-1 border-r border-slate-300">OBC</th>
                <th className="p-1 border-r border-slate-300">SC</th>
                <th className="p-1 border-r border-slate-900">OTH</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-400 font-medium">
              {entry.classList.map((c) => {
                const hST = (c.hajar.st?.kumar || 0) + (c.hajar.st?.kanya || 0);
                const hOBC = (c.hajar.obc?.kumar || 0) + (c.hajar.obc?.kanya || 0);
                const hSC = (c.hajar.sc?.kumar || 0) + (c.hajar.sc?.kanya || 0);
                const hOTH = (c.hajar.other?.kumar || 0) + (c.hajar.other?.kanya || 0);

                const mST = (c.mdm.st?.kumar || 0) + (c.mdm.st?.kanya || 0);
                const mOBC = (c.mdm.obc?.kumar || 0) + (c.mdm.obc?.kanya || 0);
                const mSC = (c.mdm.sc?.kumar || 0) + (c.mdm.sc?.kanya || 0);
                const mOTH = (c.mdm.other?.kumar || 0) + (c.mdm.other?.kanya || 0);

                const aST = (c.alpahar.st?.kumar || 0) + (c.alpahar.st?.kanya || 0);
                const aOBC = (c.alpahar.obc?.kumar || 0) + (c.alpahar.obc?.kanya || 0);
                const aSC = (c.alpahar.sc?.kumar || 0) + (c.alpahar.sc?.kanya || 0);
                const aOTH = (c.alpahar.other?.kumar || 0) + (c.alpahar.other?.kanya || 0);

                const rowMdmTotal = mST + mOBC + mSC + mOTH;

                return (
                  <tr key={`reg-row-${c.std}`} className="hover:bg-slate-50 text-slate-800">
                    <td className="p-2 font-bold text-left border-r border-slate-900 bg-slate-50">
                      {getStdLabel(c.std)}
                    </td>

                    {/* Hajar */}
                    <td className="p-1 border-r border-slate-300">{hST}</td>
                    <td className="p-1 border-r border-slate-300">{hOBC}</td>
                    <td className="p-1 border-r border-slate-300">{hSC}</td>
                    <td className="p-1 border-r border-slate-900 font-bold">{hOTH}</td>

                    {/* MDM */}
                    <td className="p-1 border-r border-slate-300 bg-amber-50/30">{mST}</td>
                    <td className="p-1 border-r border-slate-300 bg-amber-50/30">{mOBC}</td>
                    <td className="p-1 border-r border-slate-300 bg-amber-50/30">{mSC}</td>
                    <td className="p-1 border-r border-slate-900 bg-amber-50/30 font-bold">{mOTH}</td>

                    {/* Alpahar */}
                    <td className="p-1 border-r border-slate-300">{aST}</td>
                    <td className="p-1 border-r border-slate-300">{aOBC}</td>
                    <td className="p-1 border-r border-slate-300">{aSC}</td>
                    <td className="p-1 border-r border-slate-900 font-bold">{aOTH}</td>

                    {/* Row MDM Total */}
                    <td className="p-2 font-black bg-slate-100 text-slate-900">{rowMdmTotal}</td>
                  </tr>
                );
              })}
            </tbody>

            {/* Total Footer Row */}
            <tfoot>
              <tr className="bg-slate-900 text-white font-bold border-t-2 border-slate-900">
                <td className="p-2.5 text-left text-amber-300">કુલ સરવાળો</td>

                {/* Hajar totals */}
                <td className="p-1 border-r border-slate-700">{totals.hajar.totalST}</td>
                <td className="p-1 border-r border-slate-700">{totals.hajar.totalOBC}</td>
                <td className="p-1 border-r border-slate-700">{totals.hajar.totalSC}</td>
                <td className="p-1 border-r border-slate-700 text-amber-300">{totals.hajar.totalOther}</td>

                {/* MDM totals */}
                <td className="p-1 border-r border-slate-700">{totals.mdm.totalST}</td>
                <td className="p-1 border-r border-slate-700">{totals.mdm.totalOBC}</td>
                <td className="p-1 border-r border-slate-700">{totals.mdm.totalSC}</td>
                <td className="p-1 border-r border-slate-700 text-amber-300">{totals.mdm.totalOther}</td>

                {/* Alpahar totals */}
                <td className="p-1 border-r border-slate-700">{totals.alpahar.totalST}</td>
                <td className="p-1 border-r border-slate-700">{totals.alpahar.totalOBC}</td>
                <td className="p-1 border-r border-slate-700">{totals.alpahar.totalSC}</td>
                <td className="p-1 border-r border-slate-700 text-amber-300">{totals.alpahar.totalOther}</td>

                <td className="p-2.5 text-amber-300 text-sm font-black bg-emerald-950">
                  {totals.mdm.grandTotal}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Detailed Gender & Grain Consumption Summary Card */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs border border-slate-300 rounded-xl p-4 bg-slate-50">
          <div>
            <h4 className="font-bold text-slate-800 border-b border-slate-300 pb-1 mb-2">
              વિભાગવાર લાભાર્થી આંકડા (Gender Summary):
            </h4>
            <div className="space-y-1 text-slate-700 font-medium">
              <p>• કુલ હાજર વિદ્યાર્થીઓ: <strong>{totals.hajar.grandTotal}</strong> (કુમાર: {totals.hajar.kumar}, કન્યા: {totals.hajar.kanya})</p>
              <p>• મધ્યાહન ભોજન લાભાર્થી: <strong>{totals.mdm.grandTotal}</strong> (કુમાર: {totals.mdm.kumar}, કન્યા: {totals.mdm.kanya})</p>
              <p>• અલ્પહાર (નાસ્તો) લાભાર્થી: <strong>{totals.alpahar.grandTotal}</strong> (કુમાર: {totals.alpahar.kumar}, કન્યા: {totals.alpahar.kanya})</p>
              <p>• પ્રાથમિક (ધોરણ ૧-૫): <strong>{totals.primaryMdm}</strong> | ઉચ્ચ પ્રાથમિક (ધોરણ ૬-૮): <strong>{totals.upperPrimaryMdm}</strong></p>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-slate-800 border-b border-slate-300 pb-1 mb-2">
              આજના અનાજ / રાશન વપરાશનો અંદાજ (Ration Estimate):
            </h4>
            <div className="space-y-1 text-slate-700 font-medium">
              <p>• અંદાજિત ઘઉં વપરાશ: <strong>{grain.wheatKg} કિ.ગ્રા.</strong></p>
              <p>• અંદાજિત ચોખા વપરાશ: <strong>{grain.riceKg} કિ.ગ્રા.</strong></p>
              <p>• તુવેર/મિશ્ર દાળ વપરાશ: <strong>{grain.dalKg} કિ.ગ્રા.</strong></p>
              <p>• ખાદ્ય તેલ વપરાશ: <strong>{grain.oilKg} કિ.ગ્રા.</strong></p>
            </div>
          </div>
        </div>

        {/* Daily Remarks & Signatures */}
        <div className="pt-4 border-t border-slate-300 space-y-6">
          {entry.notes && (
            <p className="text-xs text-slate-700 italic bg-amber-50 p-2.5 rounded border border-amber-200">
              <strong>નોંધ:</strong> {entry.notes}
            </p>
          )}

          {/* Signature Columns */}
          <div className="grid grid-cols-3 text-center text-xs font-bold text-slate-800 pt-10">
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

      </div>
    </div>
  );
};
