import React, { useState } from 'react';
import { Lock, Unlock, ShieldAlert, CheckCircle2, X, Phone, KeyRound } from 'lucide-react';

interface Std7ALoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const Std7ALoginModal: React.FC<Std7ALoginModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [teacherId, setTeacherId] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = teacherId.trim();
    const cleanPw = password.trim();

    if (cleanId === '7096737731' && cleanPw === '7096737731') {
      localStorage.setItem('std7a_unlocked', 'true');
      setErrorMsg('');
      onSuccess();
      onClose();
    } else {
      setErrorMsg('અમાન્ય આઈડી અથવા પાસવર્ડ! ધોરણ ૭-અ ના શિક્ષક માટે આઈડી અને પાસવર્ડ બંને 7096737731 છે.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-2xl border-2 border-blue-900 max-w-md w-full overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-400 text-slate-950 font-black flex items-center justify-center shadow-inner text-lg">
              <Lock className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-amber-300">
                ધોરણ ૭-અ શિક્ષક લૉગિન
              </h3>
              <p className="text-xs text-blue-200">
                Class Teacher Authentication (Std 7-A)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/10 text-slate-300 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-3.5 text-xs text-blue-900 flex items-start gap-2.5">
            <ShieldAlert className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">ધોરણ ૭-અ ખોલવા માટે લૉગિન કરો:</p>
              <p className="text-slate-600 mt-0.5">
                શિક્ષકે આઈડી અને પાસવર્ડ બંને તરીકે પોતાનો નોંધાયેલ મોબાઈલ નંબર <strong>7096737731</strong> દાખલ કરવાનો રહેશે.
              </p>
            </div>
          </div>

          {errorMsg && (
            <div className="bg-red-50 border border-red-300 rounded-2xl p-3 text-xs text-red-700 font-bold flex items-start gap-2 animate-shake">
              <ShieldAlert className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Teacher ID Field */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              શિક્ષક આઈડી (Teacher ID)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Phone className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={teacherId}
                onChange={(e) => setTeacherId(e.target.value)}
                placeholder="૭૦૯૬૭૩૭૭૩૧ દાખલ કરો"
                className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-600 focus:outline-none"
                autoFocus
              />
            </div>
          </div>

          {/* Password Field */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              પાસવર્ડ (Password)
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <KeyRound className="w-4 h-4" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="પાસવર્ડ દાખલ કરો"
                className="w-full pl-9 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-xs text-slate-500 hover:text-slate-700 font-bold"
              >
                {showPassword ? 'છુપાવો' : 'જુઓ'}
              </button>
            </div>
          </div>

          {/* Buttons */}
          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-100 transition"
            >
              રદ કરો (Cancel)
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-blue-900 hover:bg-blue-950 text-white text-xs font-black uppercase tracking-wider shadow-lg flex items-center gap-2 transition"
            >
              <Unlock className="w-4 h-4 text-amber-300" />
              <span>૭-અ અનલોક કરો</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
