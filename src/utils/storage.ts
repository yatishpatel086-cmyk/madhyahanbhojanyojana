import { DailyMDMEntry, SchoolMasterData, WeeklyMenuItem } from '../types';
import { DEFAULT_SCHOOL_MASTER, DEFAULT_WEEKLY_MENU, createInitialDailyEntry } from '../data/initialData';

const STORAGE_KEYS = {
  ENTRIES: 'bhikhapura_mdm_entries_v1',
  SCHOOL_MASTER: 'bhikhapura_school_master_v1',
  WEEKLY_MENU: 'bhikhapura_weekly_menu_v1',
};

export const getStoredMasterData = (): SchoolMasterData => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SCHOOL_MASTER);
    if (raw) {
      const data: SchoolMasterData = JSON.parse(raw);
      if (!data.udiseCode || data.udiseCode === '24190104501') {
        data.udiseCode = '24170303201';
        saveMasterData(data);
      }
      if (data.enrollmentList && !data.enrollmentList.some(cl => cl.std === 0)) {
        const balvatikaDefault = DEFAULT_SCHOOL_MASTER.enrollmentList.find(cl => cl.std === 0);
        if (balvatikaDefault) {
          data.enrollmentList.unshift(balvatikaDefault);
        }
      }

      // Migrate std: 7 -> std: 71 (7-A) and std: 72 (7-B)
      if (data.enrollmentList && data.enrollmentList.some(cl => cl.std === 7) && !data.enrollmentList.some(cl => cl.std === 71)) {
        const idx7 = data.enrollmentList.findIndex(cl => cl.std === 7);
        if (idx7 !== -1) {
          const old7 = data.enrollmentList[idx7];
          const half71 = JSON.parse(JSON.stringify(old7));
          const half72 = JSON.parse(JSON.stringify(old7));

          half71.std = 71;
          half72.std = 72;

          // Divide counts roughly in half
          (['st', 'obc', 'sc', 'other'] as const).forEach(cat => {
            half71.enrolled[cat].kumar = Math.ceil(old7.enrolled[cat].kumar / 2);
            half71.enrolled[cat].kanya = Math.ceil(old7.enrolled[cat].kanya / 2);
            half72.enrolled[cat].kumar = Math.floor(old7.enrolled[cat].kumar / 2);
            half72.enrolled[cat].kanya = Math.floor(old7.enrolled[cat].kanya / 2);
          });

          data.enrollmentList.splice(idx7, 1, half71, half72);
        }
      }
      return data;
    }
  } catch (e) {
    console.error('Error loading master data', e);
  }
  return DEFAULT_SCHOOL_MASTER;
};

export const saveMasterData = (data: SchoolMasterData) => {
  try {
    localStorage.setItem(STORAGE_KEYS.SCHOOL_MASTER, JSON.stringify(data));
  } catch (e) {
    console.error('Error saving master data', e);
  }
};

export const getStoredWeeklyMenu = (): WeeklyMenuItem[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.WEEKLY_MENU);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Error loading menu', e);
  }
  return DEFAULT_WEEKLY_MENU;
};

export const saveWeeklyMenu = (menu: WeeklyMenuItem[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.WEEKLY_MENU, JSON.stringify(menu));
  } catch (e) {
    console.error('Error saving menu', e);
  }
};

export const getAllStoredEntries = (): Record<string, DailyMDMEntry> => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ENTRIES);
    if (raw) {
      const parsed: Record<string, DailyMDMEntry> = JSON.parse(raw);
      // Ensure each entry has Balvatika (std: 0)
      const master = getStoredMasterData();
      const balvatikaMaster = master.enrollmentList.find(cl => cl.std === 0);
      
      Object.keys(parsed).forEach(date => {
        const entry = parsed[date];
        if (entry.classList && !entry.classList.some(cl => cl.std === 0)) {
          const defaultEnroll = balvatikaMaster?.enrolled || {
            st: { kumar: 4, kanya: 4 },
            obc: { kumar: 5, kanya: 6 },
            sc: { kumar: 2, kanya: 2 },
            other: { kumar: 1, kanya: 1 },
          };
          
          entry.classList.unshift({
            std: 0,
            hajar: JSON.parse(JSON.stringify(defaultEnroll)),
            mdm: JSON.parse(JSON.stringify(defaultEnroll)),
            alpahar: JSON.parse(JSON.stringify(defaultEnroll)),
          });
        }

        // Migrate std: 7 -> 71 (7-A) and 72 (7-B)
        if (entry.classList && entry.classList.some(cl => cl.std === 7) && !entry.classList.some(cl => cl.std === 71)) {
          const idx7 = entry.classList.findIndex(cl => cl.std === 7);
          if (idx7 !== -1) {
            const old7 = entry.classList[idx7];
            const half71 = JSON.parse(JSON.stringify(old7));
            const half72 = JSON.parse(JSON.stringify(old7));
            half71.std = 71;
            half72.std = 72;

            (['st', 'obc', 'sc', 'other'] as const).forEach(cat => {
              (['hajar', 'mdm', 'alpahar'] as const).forEach(sec => {
                half71[sec][cat].kumar = Math.ceil((old7[sec][cat]?.kumar || 0) / 2);
                half71[sec][cat].kanya = Math.ceil((old7[sec][cat]?.kanya || 0) / 2);
                half72[sec][cat].kumar = Math.floor((old7[sec][cat]?.kumar || 0) / 2);
                half72[sec][cat].kanya = Math.floor((old7[sec][cat]?.kanya || 0) / 2);
              });
            });

            entry.classList.splice(idx7, 1, half71, half72);
          }
        }
      });
      return parsed;
    }
  } catch (e) {
    console.error('Error loading entries', e);
  }
  
  // If empty, generate today's initial entry
  const todayStr = new Date().toISOString().split('T')[0];
  const initial = createInitialDailyEntry(todayStr);
  const map: Record<string, DailyMDMEntry> = { [todayStr]: initial };
  saveAllEntries(map);
  return map;
};

export const saveAllEntries = (entries: Record<string, DailyMDMEntry>) => {
  try {
    localStorage.setItem(STORAGE_KEYS.ENTRIES, JSON.stringify(entries));
  } catch (e) {
    console.error('Error saving entries', e);
  }
};

export const getEntryForDate = (dateStr: string): DailyMDMEntry => {
  const all = getAllStoredEntries();
  if (all[dateStr]) {
    return all[dateStr];
  }
  // If no entry exists for this date, create a new blank/default template based on master enrollment
  const master = getStoredMasterData();
  const newEntry: DailyMDMEntry = {
    id: `entry-${dateStr}`,
    date: dateStr,
    schoolName: master.schoolName,
    udiseCode: master.udiseCode,
    isHoliday: false,
    notes: '',
    updatedAt: new Date().toISOString(),
    classList: master.enrollmentList.map((cl) => ({
      std: cl.std,
      hajar: {
        st: { kumar: cl.enrolled.st.kumar, kanya: cl.enrolled.st.kanya },
        obc: { kumar: cl.enrolled.obc.kumar, kanya: cl.enrolled.obc.kanya },
        sc: { kumar: cl.enrolled.sc.kumar, kanya: cl.enrolled.sc.kanya },
        other: { kumar: cl.enrolled.other.kumar, kanya: cl.enrolled.other.kanya },
      },
      mdm: {
        st: { kumar: cl.enrolled.st.kumar, kanya: cl.enrolled.st.kanya },
        obc: { kumar: cl.enrolled.obc.kumar, kanya: cl.enrolled.obc.kanya },
        sc: { kumar: cl.enrolled.sc.kumar, kanya: cl.enrolled.sc.kanya },
        other: { kumar: cl.enrolled.other.kumar, kanya: cl.enrolled.other.kanya },
      },
      alpahar: {
        st: { kumar: cl.enrolled.st.kumar, kanya: cl.enrolled.st.kanya },
        obc: { kumar: cl.enrolled.obc.kumar, kanya: cl.enrolled.obc.kanya },
        sc: { kumar: cl.enrolled.sc.kumar, kanya: cl.enrolled.sc.kanya },
        other: { kumar: cl.enrolled.other.kumar, kanya: cl.enrolled.other.kanya },
      },
    })),
  };
  return newEntry;
};

export const saveEntryForDate = (entry: DailyMDMEntry) => {
  const all = getAllStoredEntries();
  all[entry.date] = { ...entry, updatedAt: new Date().toISOString() };
  saveAllEntries(all);
};

export const exportDataAsJSON = () => {
  const exportPayload = {
    schoolMaster: getStoredMasterData(),
    weeklyMenu: getStoredWeeklyMenu(),
    entries: getAllStoredEntries(),
    exportedAt: new Date().toISOString(),
    app: "Bhikhapura Primary School MDM App",
  };

  const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `bhikhapura_mdm_backup_${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
};

export const importDataFromJSON = (jsonString: string): boolean => {
  try {
    const data = JSON.parse(jsonString);
    if (data.schoolMaster) saveMasterData(data.schoolMaster);
    if (data.weeklyMenu) saveWeeklyMenu(data.weeklyMenu);
    if (data.entries) saveAllEntries(data.entries);
    return true;
  } catch (e) {
    console.error('Import failed', e);
    return false;
  }
};
