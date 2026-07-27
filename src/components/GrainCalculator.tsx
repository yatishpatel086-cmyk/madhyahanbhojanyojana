import React, { useState } from 'react';
import { DailyMDMEntry } from '../types';
import { calculateEntryTotals, calculateGrainConsumption } from '../utils/calculations';
import { Wheat, Calculator, AlertCircle } from 'lucide-react';

interface GrainCalculatorProps {
  entry: DailyMDMEntry;
}

export const GrainCalculator: React.FC<GrainCalculatorProps> = ({ entry }) => {
  const totals = calculateEntryTotals(entry);
  const grainToday = calculateGrainConsumption(entry);

  // Custom simulation inputs
  const [customPrimary, setCustomPrimary] = useState<number>(totals.primaryMdm || 40);
  const [customUpperPrimary, setCustomUpperPrimary] = useState<number>(totals.upperPrimaryMdm || 50);
  const [daysCount, setDaysCount] = useState<number>(22); // 1 month working days

  // Calculations for custom simulation
  // Primary: 60g wheat, 40g rice, 20g dal, 5g oil
  // Upper Primary: 90g wheat, 60g rice, 30g dal, 7.5g oil
  const simPrimaryWheatKg = (customPrimary * 60 * daysCount) / 1000;
  const simPrimaryRiceKg = (customPrimary * 40 * daysCount) / 1000;
  const simPrimaryDalKg = (customPrimary * 20 * daysCount) / 1000;
  const simPrimaryOilKg = (customPrimary * 5 * daysCount) / 1000;

  const simUpperWheatKg = (customUpperPrimary * 90 * daysCount) / 1000;
  const simUpperRiceKg = (customUpperPrimary * 60 * daysCount) / 1000;
  const simUpperDalKg = (customUpperPrimary * 30 * daysCount) / 1000;
  const simUpperOilKg = (customUpperPrimary * 7.5 * daysCount) / 1000;

  const simTotalWheat = +(simPrimaryWheatKg + simUpperWheatKg).toFixed(1);
  const simTotalRice = +(simPrimaryRiceKg + simUpperRiceKg).toFixed(1);
  const simTotalDal = +(simPrimaryDalKg + simUpperDalKg).toFixed(1);
  const simTotalOil = +(simPrimaryOilKg + simUpperOilKg).toFixed(1);

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <Wheat className="w-5 h-5 text-amber-600" />
          <span>અનાજ (રાશન) અને કાચા માલ સ્ટોક ગણતરી પત્રક</span>
        </h2>
        <p className="text-xs text-slate-500 font-medium mt-0.5">
          PM POSHAN નિયમ: બાલવાટિકા અને ધોરણ ૧ થી ૫ (૧૦૦ ગ્રામ અનાજ/બાળક) અને ધોરણ ૬ થી ૮ (૧૫૦ ગ્રામ અનાજ/બાળક)
        </p>
      </div>

      {/* Today's Grain Usage Card */}
      <div className="bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 text-white rounded-2xl shadow-md p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-amber-400/40 pb-3">
          <h3 className="font-bold text-lg text-amber-100">આજના દિવસનો અનાજ વપરાશ (Today's Usage)</h3>
          <span className="text-xs font-semibold bg-amber-900/40 px-3 py-1 rounded-full border border-amber-300/30">
            તારીખ: {entry.date}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div className="p-3 bg-amber-900/30 rounded-xl border border-amber-300/30">
            <span className="text-xs font-semibold text-amber-200 block">ઘઉં (Wheat)</span>
            <span className="text-2xl font-black text-white">{grainToday.wheatKg} <span className="text-xs">kg</span></span>
          </div>

          <div className="p-3 bg-amber-900/30 rounded-xl border border-amber-300/30">
            <span className="text-xs font-semibold text-amber-200 block">ચોખા (Rice)</span>
            <span className="text-2xl font-black text-white">{grainToday.riceKg} <span className="text-xs">kg</span></span>
          </div>

          <div className="p-3 bg-amber-900/30 rounded-xl border border-amber-300/30">
            <span className="text-xs font-semibold text-amber-200 block">તુવેર દાળ (Dal)</span>
            <span className="text-2xl font-black text-white">{grainToday.dalKg} <span className="text-xs">kg</span></span>
          </div>

          <div className="p-3 bg-amber-900/30 rounded-xl border border-amber-300/30">
            <span className="text-xs font-semibold text-amber-200 block">ખાદ્ય તેલ (Oil)</span>
            <span className="text-2xl font-black text-white">{grainToday.oilKg} <span className="text-xs">kg</span></span>
          </div>
        </div>

        <div className="text-xs text-amber-100 flex items-center justify-between pt-2 border-t border-amber-400/30">
          <span>બાલવાટિકા અને પ્રાથમિક (૧-૫): <strong>{totals.primaryMdm} બાળકો</strong></span>
          <span>ઉચ્ચ પ્રાથમિક (૬-૮): <strong>{totals.upperPrimaryMdm} બાળકો</strong></span>
          <span>કુલ ભોજન: <strong>{totals.mdm.grandTotal} બાળકો</strong></span>
        </div>
      </div>

      {/* Interactive Custom Stock Estimator */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6 space-y-6">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Calculator className="w-5 h-5 text-emerald-700" />
          <h3 className="font-bold text-slate-800 text-base">
            માસિક / કસ્ટમ રાશન જરૂરિયાત કેલ્ક્યુલેટર
          </h3>
        </div>

        {/* Form Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              બાલવાટિકા અને ધોરણ ૧ થી ૫ બાળકો સંખ્યા:
            </label>
            <input
              type="number"
              value={customPrimary}
              onChange={(e) => setCustomPrimary(Math.max(0, parseInt(e.target.value) || 0))}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold text-slate-800 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              ધોરણ ૬ થી ૮ બાળકો સંખ્યા:
            </label>
            <input
              type="number"
              value={customUpperPrimary}
              onChange={(e) => setCustomUpperPrimary(Math.max(0, parseInt(e.target.value) || 0))}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold text-slate-800 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              શૈક્ષણિક દિવસોની સંખ્યા (Days):
            </label>
            <input
              type="number"
              value={daysCount}
              onChange={(e) => setDaysCount(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold text-slate-800 text-sm"
            />
          </div>
        </div>

        {/* Calculated Result Cards */}
        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
          <h4 className="font-bold text-xs text-slate-600 uppercase tracking-wider">
            {daysCount} દિવસ માટે જરૂરી અનાજ અને સામગ્રી સ્ટોક:
          </h4>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="p-3 bg-white rounded-xl border border-slate-200 font-bold shadow-sm">
              <span className="text-slate-500 text-xs block">કુલ ઘઉં</span>
              <span className="text-xl text-amber-800 font-black">{simTotalWheat} kg</span>
            </div>

            <div className="p-3 bg-white rounded-xl border border-slate-200 font-bold shadow-sm">
              <span className="text-slate-500 text-xs block">કુલ ચોખા</span>
              <span className="text-xl text-amber-800 font-black">{simTotalRice} kg</span>
            </div>

            <div className="p-3 bg-white rounded-xl border border-slate-200 font-bold shadow-sm">
              <span className="text-slate-500 text-xs block">કુલ દાળ</span>
              <span className="text-xl text-amber-800 font-black">{simTotalDal} kg</span>
            </div>

            <div className="p-3 bg-white rounded-xl border border-slate-200 font-bold shadow-sm">
              <span className="text-slate-500 text-xs block">કુલ તેલ</span>
              <span className="text-xl text-amber-800 font-black">{simTotalOil} kg</span>
            </div>
          </div>
        </div>

        <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
          <p>
            <strong>નોંધ:</strong> આ ગણતરી PM POSHAN પોર્ટલ ગુજરાત રાજ્ય મધ્યાહન ભોજન નર્મ અનુસાર કમ્પ્યુટ થયેલ છે.
          </p>
        </div>
      </div>

    </div>
  );
};
