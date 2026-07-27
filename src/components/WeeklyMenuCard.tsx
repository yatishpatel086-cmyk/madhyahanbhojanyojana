import React, { useState } from 'react';
import { WeeklyMenuItem } from '../types';
import { Utensils, Coffee, Edit3, Save, Check } from 'lucide-react';

interface WeeklyMenuCardProps {
  menuList: WeeklyMenuItem[];
  onSaveMenu: (updated: WeeklyMenuItem[]) => void;
}

export const WeeklyMenuCard: React.FC<WeeklyMenuCardProps> = ({ menuList, onSaveMenu }) => {
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editItem, setEditItem] = useState<WeeklyMenuItem | null>(null);

  const startEdit = (index: number) => {
    setEditingIndex(index);
    setEditItem({ ...menuList[index] });
  };

  const handleSaveItem = () => {
    if (editingIndex !== null && editItem) {
      const updated = [...menuList];
      updated[editingIndex] = editItem;
      onSaveMenu(updated);
      setEditingIndex(null);
      setEditItem(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 sm:p-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Utensils className="w-5 h-5 text-amber-600" />
            <span>મધ્યાહન ભોજન અને અલ્પહાર સાપ્તાહિક મેનુ</span>
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            PM POSHAN ગુજરાત સરકાર દ્વારા નિર્ધારિત દૈનિક પોષણ ટાઇમટેબલ
          </p>
        </div>
      </div>

      {/* Grid of Days */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {menuList.map((item, index) => {
          const isEditing = editingIndex === index;

          return (
            <div
              key={`menu-${item.dayNameEng}`}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between hover:border-amber-300 transition"
            >
              {/* Day Header */}
              <div className="bg-gradient-to-r from-emerald-800 to-teal-800 text-white p-3.5 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-base text-amber-200">{item.dayNameGuj}</h3>
                  <span className="text-[10px] text-emerald-200 uppercase font-semibold">{item.dayNameEng}</span>
                </div>

                {!isEditing ? (
                  <button
                    onClick={() => startEdit(index)}
                    className="p-1.5 bg-emerald-950/60 hover:bg-emerald-900 rounded-lg text-amber-300 transition"
                    title="મેનુ સુધારો"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={handleSaveItem}
                    className="flex items-center gap-1 px-2.5 py-1 bg-amber-400 text-emerald-950 rounded-lg text-xs font-bold shadow-sm"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>સેવ</span>
                  </button>
                )}
              </div>

              {/* Menu Details */}
              <div className="p-4 space-y-3 text-xs flex-1">
                {isEditing && editItem ? (
                  <div className="space-y-3">
                    <div>
                      <label className="block font-bold text-amber-900 mb-1">મધ્યાહન ભોજન મેનુ:</label>
                      <input
                        type="text"
                        value={editItem.mdmMenuGuj}
                        onChange={(e) => setEditItem({ ...editItem, mdmMenuGuj: e.target.value })}
                        className="w-full px-2.5 py-1.5 border rounded-lg font-medium text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-emerald-900 mb-1">અલ્પહાર (નાસ્તો):</label>
                      <input
                        type="text"
                        value={editItem.alpaharMenuGuj}
                        onChange={(e) => setEditItem({ ...editItem, alpaharMenuGuj: e.target.value })}
                        className="w-full px-2.5 py-1.5 border rounded-lg font-medium text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">ઘટકો / સામગ્રી:</label>
                      <input
                        type="text"
                        value={editItem.ingredientsGuj}
                        onChange={(e) => setEditItem({ ...editItem, ingredientsGuj: e.target.value })}
                        className="w-full px-2.5 py-1.5 border rounded-lg font-medium text-slate-800"
                      />
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="bg-amber-50/80 p-3 rounded-xl border border-amber-200">
                      <span className="font-bold text-amber-900 flex items-center gap-1.5 mb-1 text-xs">
                        <Utensils className="w-3.5 h-3.5 text-amber-700" />
                        મધ્યાહન ભોજન:
                      </span>
                      <p className="font-bold text-slate-800 text-sm">{item.mdmMenuGuj}</p>
                    </div>

                    <div className="bg-emerald-50/80 p-3 rounded-xl border border-emerald-200">
                      <span className="font-bold text-emerald-900 flex items-center gap-1.5 mb-1 text-xs">
                        <Coffee className="w-3.5 h-3.5 text-emerald-700" />
                        અલ્પહાર (સવારનો નાસ્તો):
                      </span>
                      <p className="font-bold text-slate-800 text-sm">{item.alpaharMenuGuj}</p>
                    </div>

                    <div className="text-[11px] text-slate-500 pt-1">
                      <strong>સામગ્રી:</strong> {item.ingredientsGuj}
                    </div>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
