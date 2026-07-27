import React, { useState } from 'react';
import { SchoolMasterData, CategoryKey, GenderKey } from '../types';
import { getStdLabel } from '../utils/calculations';
import { School, Save, Check } from 'lucide-react';

interface MasterEnrollmentModalProps {
  schoolMaster: SchoolMasterData;
  onSaveMaster: (updated: SchoolMasterData) => void;
}

export const MasterEnrollmentModal: React.FC<MasterEnrollmentModalProps> = ({
  schoolMaster,
  onSaveMaster,
}) => {
  const [data, setData] = useState<SchoolMasterData>({ ...schoolMaster });
  const [isSaved, setIsSaved] = useState<boolean>(false);

  const handleTextChange = (field: keyof SchoolMasterData, value: string) => {
    setData({ ...data, [field]: value });
    setIsSaved(false);
  };

  const handleEnrollmentCountChange = (
    std: number,
    cat: CategoryKey,
    gender: GenderKey,
    val: number
  ) => {
    const num = Math.max(0, isNaN(val) ? 0 : val);
    const updatedList = data.enrollmentList.map((cl) => {
      if (cl.std !== std) return cl;
      return {
        ...cl,
        enrolled: {
          ...cl.enrolled,
          [cat]: {
            ...cl.enrolled[cat],
            [gender]: num,
          },
        },
      };
    });

    setData({ ...data, enrollmentList: updatedList });
    setIsSaved(false);
  };

  const handleSave = () => {
    onSaveMaster(data);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <School className="w-5 h-5 text-emerald-700" />
            <span>શાળા માહિતી અને નોંધાયેલ સંખ્યા (School Enrollment Master)</span>
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            ભીખાપુરા પ્રાથમિક શાળાના બાલવાટિકા તથા ધોરણ ૧ થી ૮ ના નોંધાયેલા બાળકોની વિગત સેટ કરો
          </p>
        </div>

        <button
          onClick={handleSave}
          className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl font-bold text-sm transition shadow-md ${
            isSaved
              ? 'bg-emerald-600 text-white'
              : 'bg-amber-500 hover:bg-amber-400 text-emerald-950'
          }`}
        >
          {isSaved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          <span>{isSaved ? 'સેવ થયેલ છે' : 'માહિતી સેવ કરો'}</span>
        </button>
      </div>

      {/* Basic School Info Form */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6 space-y-4">
        <h3 className="font-bold text-sm text-slate-800 border-b border-slate-100 pb-2">
          શાળા અને ઇનચાર્જ સામાન્ય વિગત:
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs font-semibold">
          <div>
            <label className="block text-slate-700 mb-1">શાળાનું નામ:</label>
            <input
              type="text"
              value={data.schoolName}
              onChange={(e) => handleTextChange('schoolName', e.target.value)}
              className="w-full px-3 py-2 border rounded-xl font-bold text-slate-800"
            />
          </div>

          <div>
            <label className="block text-slate-700 mb-1">UDISE Code:</label>
            <input
              type="text"
              value={data.udiseCode}
              onChange={(e) => handleTextChange('udiseCode', e.target.value)}
              className="w-full px-3 py-2 border rounded-xl font-bold text-slate-800"
            />
          </div>

          <div>
            <label className="block text-slate-700 mb-1">સી.આર.સી. (Cluster):</label>
            <input
              type="text"
              value={data.clusterName}
              onChange={(e) => handleTextChange('clusterName', e.target.value)}
              className="w-full px-3 py-2 border rounded-xl font-bold text-slate-800"
            />
          </div>

          <div>
            <label className="block text-slate-700 mb-1">તાલુકો (Block):</label>
            <input
              type="text"
              value={data.blockName}
              onChange={(e) => handleTextChange('blockName', e.target.value)}
              className="w-full px-3 py-2 border rounded-xl font-bold text-slate-800"
            />
          </div>

          <div>
            <label className="block text-slate-700 mb-1">આચાર્યશ્રીનું નામ:</label>
            <input
              type="text"
              value={data.headmasterName}
              onChange={(e) => handleTextChange('headmasterName', e.target.value)}
              className="w-full px-3 py-2 border rounded-xl font-bold text-slate-800"
            />
          </div>

          <div>
            <label className="block text-slate-700 mb-1">MDM ઇનચાર્જ શિક્ષક:</label>
            <input
              type="text"
              value={data.mdmInchargeName}
              onChange={(e) => handleTextChange('mdmInchargeName', e.target.value)}
              className="w-full px-3 py-2 border rounded-xl font-bold text-slate-800"
            />
          </div>
        </div>
      </div>

      {/* Class Wise Master Enrollment Strength Matrix */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6 space-y-4">
        <h3 className="font-bold text-sm text-slate-800 border-b border-slate-100 pb-2">
          ધોરણવાર કુલ નોંધાયેલ સંખ્યા (ST, OBC, SC, અન્ય - કુમાર/કન્યા):
        </h3>

        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="bg-slate-800 text-white font-bold text-center">
                <th className="p-2.5 text-left border-r border-slate-700">ધોરણ</th>
                <th colSpan={2} className="p-1 bg-emerald-900 border-r border-slate-700">ST</th>
                <th colSpan={2} className="p-1 bg-amber-900 border-r border-slate-700">OBC</th>
                <th colSpan={2} className="p-1 bg-blue-900 border-r border-slate-700">SC</th>
                <th colSpan={2} className="p-1 bg-slate-700 border-r border-slate-700">OTHER</th>
                <th className="p-2.5 bg-slate-900 text-amber-300">કુલ</th>
              </tr>
              <tr className="bg-slate-100 text-slate-700 font-bold text-center border-b border-slate-200 text-[11px]">
                <th className="p-1 border-r border-slate-200">શ્રેણી</th>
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
              {data.enrollmentList.map((cl) => {
                const rowTotal =
                  (cl.enrolled.st.kumar || 0) + (cl.enrolled.st.kanya || 0) +
                  (cl.enrolled.obc.kumar || 0) + (cl.enrolled.obc.kanya || 0) +
                  (cl.enrolled.sc.kumar || 0) + (cl.enrolled.sc.kanya || 0) +
                  (cl.enrolled.other.kumar || 0) + (cl.enrolled.other.kanya || 0);

                return (
                  <tr key={`master-row-${cl.std}`} className="hover:bg-slate-50">
                    <td className="p-2 font-bold text-slate-800 border-r border-slate-200 bg-slate-50">
                      {getStdLabel(cl.std)}
                    </td>

                    {(['st', 'obc', 'sc', 'other'] as CategoryKey[]).map((cat) => (
                      <React.Fragment key={`master-inputs-${cl.std}-${cat}`}>
                        <td className="p-1 border-r border-slate-200 text-center">
                          <input
                            type="number"
                            min={0}
                            value={cl.enrolled[cat]?.kumar || ''}
                            onChange={(e) => handleEnrollmentCountChange(cl.std, cat, 'kumar', parseInt(e.target.value))}
                            className="w-10 text-center py-1 border border-slate-300 rounded font-bold text-blue-800"
                          />
                        </td>
                        <td className="p-1 border-r border-slate-200 text-center">
                          <input
                            type="number"
                            min={0}
                            value={cl.enrolled[cat]?.kanya || ''}
                            onChange={(e) => handleEnrollmentCountChange(cl.std, cat, 'kanya', parseInt(e.target.value))}
                            className="w-10 text-center py-1 border border-slate-300 rounded font-bold text-pink-700"
                          />
                        </td>
                      </React.Fragment>
                    ))}

                    <td className="p-2 text-center font-black bg-slate-100 text-slate-900">
                      {rowTotal}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
