import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { DailyEntryForm } from './components/DailyEntryForm';
import { DailyRegisterView } from './components/DailyRegisterView';
import { MonthlyReportView } from './components/MonthlyReportView';
import { WeeklyMenuCard } from './components/WeeklyMenuCard';
import { GrainCalculator } from './components/GrainCalculator';
import { MasterEnrollmentModal } from './components/MasterEnrollmentModal';
import { GeminiSummaryModal } from './components/GeminiSummaryModal';

import {
  getAllStoredEntries,
  saveEntryForDate,
  getStoredMasterData,
  saveMasterData,
  getStoredWeeklyMenu,
  saveWeeklyMenu,
  exportDataAsJSON,
  importDataFromJSON,
  getEntryForDate,
} from './utils/storage';
import { DailyMDMEntry, SchoolMasterData, WeeklyMenuItem } from './types';

export default function App() {
  const todayStr = new Date().toISOString().split('T')[0];
  
  const [currentDate, setCurrentDate] = useState<string>(todayStr);
  const [activeTab, setActiveTab] = useState<'entry' | 'register' | 'monthly' | 'master'>('entry');
  
  const [entriesMap, setEntriesMap] = useState<Record<string, DailyMDMEntry>>(() => getAllStoredEntries());
  const [schoolMaster, setSchoolMaster] = useState<SchoolMasterData>(() => getStoredMasterData());
  const [weeklyMenu, setWeeklyMenu] = useState<WeeklyMenuItem[]>(() => getStoredWeeklyMenu());

  const [isSaved, setIsSaved] = useState<boolean>(true);
  const [isAiModalOpen, setIsAiModalOpen] = useState<boolean>(false);

  useEffect(() => {
    document.title = `${schoolMaster.schoolName} - PM POSHAN MDM પત્રક (${schoolMaster.udiseCode})`;
  }, [schoolMaster.schoolName, schoolMaster.udiseCode]);

  // Get current active entry or generate template
  const currentEntry: DailyMDMEntry = entriesMap[currentDate] || getEntryForDate(currentDate);

  // Handle entry edit in real-time
  const handleEntryChange = (updated: DailyMDMEntry) => {
    const updatedMap = { ...entriesMap, [currentDate]: updated };
    setEntriesMap(updatedMap);
    saveEntryForDate(updated);
    setIsSaved(true);
  };

  // Explicit Manual Save Action
  const handleSaveAll = () => {
    saveEntryForDate(currentEntry);
    saveMasterData(schoolMaster);
    saveWeeklyMenu(weeklyMenu);
    setIsSaved(true);
    setTimeout(() => setIsSaved(true), 2000);
  };

  // Update Master Data
  const handleSaveMaster = (updatedMaster: SchoolMasterData) => {
    setSchoolMaster(updatedMaster);
    saveMasterData(updatedMaster);
  };

  // Update Weekly Menu
  const handleSaveMenu = (updatedMenu: WeeklyMenuItem[]) => {
    setWeeklyMenu(updatedMenu);
    saveWeeklyMenu(updatedMenu);
  };

  // Export JSON
  const handleExport = () => {
    exportDataAsJSON();
  };

  // Import JSON
  const handleImport = () => {
    const freshEntries = getAllStoredEntries();
    const freshMaster = getStoredMasterData();
    const freshMenu = getStoredWeeklyMenu();

    setEntriesMap(freshEntries);
    setSchoolMaster(freshMaster);
    setWeeklyMenu(freshMenu);
    alert('ડેટા સફળતાપૂર્વક અપલોડ થયેલ છે!');
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans flex flex-col antialiased selection:bg-amber-300 selection:text-emerald-950">
      
      {/* Top Header */}
      <Header
        currentDate={currentDate}
        onDateChange={(d) => {
          setCurrentDate(d);
          setIsSaved(true);
        }}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        schoolMaster={schoolMaster}
        onSave={handleSaveAll}
        isSaved={isSaved}
        onExport={handleExport}
        onImport={handleImport}
        onOpenAiModal={() => setIsAiModalOpen(true)}
      />

      {/* Main App Content View Switcher */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* Tab 1: Daily Entry Form */}
        {activeTab === 'entry' && (
          <DailyEntryForm
            entry={currentEntry}
            onChange={handleEntryChange}
            schoolMaster={schoolMaster}
            weeklyMenu={weeklyMenu}
            onSubmit={handleSaveAll}
          />
        )}

        {/* Tab 2: Printable Daily Register */}
        {activeTab === 'register' && (
          <DailyRegisterView
            entry={currentEntry}
            schoolMaster={schoolMaster}
          />
        )}

        {/* Tab 3: Monthly Summary Report */}
        {activeTab === 'monthly' && (
          <MonthlyReportView
            entries={entriesMap}
            schoolMaster={schoolMaster}
            onOpenAiModal={() => setIsAiModalOpen(true)}
          />
        )}

        {/* Tab 4: School Master Enrollment Settings */}
        {activeTab === 'master' && (
          <MasterEnrollmentModal
            schoolMaster={schoolMaster}
            onSaveMaster={handleSaveMaster}
          />
        )}

      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-6 border-t border-slate-800 text-xs text-center print:hidden mt-auto">
        <div className="max-w-7xl mx-auto px-4 space-y-1">
          <p className="font-bold text-amber-200">
            {schoolMaster.schoolName} - મધ્યાહન ભોજન અને અલ્પહાર ડિજિટલ રજિસ્ટર (PM POSHAN)
          </p>
          <p className="text-slate-500">
            બધા હાજર, ભોજન અને અલ્પહાર આંકડા (ST, OBC, SC, અન્ય - કુમાર/કન્યા) સ્વયંચાલિત રીતે સેવ અને ગણતરી થાય છે.
          </p>
        </div>
      </footer>

      {/* AI Report Summary Modal */}
      <GeminiSummaryModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        entries={entriesMap}
        schoolMaster={schoolMaster}
      />

    </div>
  );
}
