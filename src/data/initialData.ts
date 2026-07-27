import { SchoolMasterData, WeeklyMenuItem, DailyMDMEntry, CategoryGenderCount, ClassSectionData } from '../types';

// Blank template for CategoryGenderCount
export const createEmptyCategoryGenderCount = (): CategoryGenderCount => ({
  st: { kumar: 0, kanya: 0 },
  obc: { kumar: 0, kanya: 0 },
  sc: { kumar: 0, kanya: 0 },
  other: { kumar: 0, kanya: 0 },
});

// Default enrollment data for Bhikhapura Primary School (ભીખાપુરા પ્રાથમિક શાળા)
export const DEFAULT_SCHOOL_MASTER: SchoolMasterData = {
  schoolName: "ભીખાપુરા પ્રાથમિક શાળા",
  udiseCode: "24170303201",
  clusterName: "ભીખાપુરા સી.આર.સી.",
  blockName: "તાલુકા પ્રાથમિક શિક્ષણ વિભાગ",
  districtName: "ગુજરાત",
  headmasterName: "આચાર્યશ્રી - ભીખાપુરા શાળા",
  mdmInchargeName: "એમ.ડી.એમ. ઇનચાર્જ શિક્ષક",
  cookName: "રસોઈયા / સંચાલકશ્રી",
  enrollmentList: [
    {
      std: 0,
      enrolled: {
        st: { kumar: 4, kanya: 4 },
        obc: { kumar: 5, kanya: 6 },
        sc: { kumar: 2, kanya: 2 },
        other: { kumar: 1, kanya: 1 },
      }
    },
    {
      std: 1,
      enrolled: {
        st: { kumar: 6, kanya: 5 },
        obc: { kumar: 8, kanya: 7 },
        sc: { kumar: 3, kanya: 2 },
        other: { kumar: 2, kanya: 2 },
      }
    },
    {
      std: 2,
      enrolled: {
        st: { kumar: 7, kanya: 6 },
        obc: { kumar: 9, kanya: 8 },
        sc: { kumar: 2, kanya: 3 },
        other: { kumar: 2, kanya: 1 },
      }
    },
    {
      std: 3,
      enrolled: {
        st: { kumar: 5, kanya: 8 },
        obc: { kumar: 10, kanya: 7 },
        sc: { kumar: 3, kanya: 3 },
        other: { kumar: 1, kanya: 2 },
      }
    },
    {
      std: 4,
      enrolled: {
        st: { kumar: 8, kanya: 7 },
        obc: { kumar: 11, kanya: 9 },
        sc: { kumar: 4, kanya: 2 },
        other: { kumar: 2, kanya: 3 },
      }
    },
    {
      std: 5,
      enrolled: {
        st: { kumar: 9, kanya: 8 },
        obc: { kumar: 12, kanya: 10 },
        sc: { kumar: 3, kanya: 4 },
        other: { kumar: 3, kanya: 2 },
      }
    },
    {
      std: 6,
      enrolled: {
        st: { kumar: 10, kanya: 9 },
        obc: { kumar: 14, kanya: 12 },
        sc: { kumar: 5, kanya: 4 },
        other: { kumar: 4, kanya: 3 },
      }
    },
    {
      std: 71, // Std 7-A (ધોરણ ૭-અ)
      enrolled: {
        st: { kumar: 6, kanya: 5 },
        obc: { kumar: 7, kanya: 6 },
        sc: { kumar: 2, kanya: 3 },
        other: { kumar: 2, kanya: 2 },
      }
    },
    {
      std: 72, // Std 7-B (ધોરણ ૭-બ)
      enrolled: {
        st: { kumar: 5, kanya: 5 },
        obc: { kumar: 6, kanya: 5 },
        sc: { kumar: 2, kanya: 2 },
        other: { kumar: 1, kanya: 2 },
      }
    },
    {
      std: 8,
      enrolled: {
        st: { kumar: 12, kanya: 11 },
        obc: { kumar: 15, kanya: 13 },
        sc: { kumar: 6, kanya: 5 },
        other: { kumar: 4, kanya: 3 },
      }
    },
  ]
};

// PM POSHAN Gujarat Weekly MDM & Alpahar Menu Chart
export const DEFAULT_WEEKLY_MENU: WeeklyMenuItem[] = [
  {
    dayNameGuj: "સોમવાર",
    dayNameEng: "Monday",
    mdmMenuGuj: "વેજીટેબલ પુલાવ / દાળ-ભાત",
    alpaharMenuGuj: "ચણા ચાટ / શેકેલા ચણા",
    ingredientsGuj: "ચોખા, મિશ્ર શાકભાજી, તેલ, મસાલા, તુવેર દાળ",
  },
  {
    dayNameGuj: "મંગળવાર",
    dayNameEng: "Tuesday",
    mdmMenuGuj: "ઘઉંની રોટલી / સુખડી અને ચણાનું શાક",
    alpaharMenuGuj: "સુખડી / શીરો",
    ingredientsGuj: "ઘઉંનો લોટ, ગોળ, શુદ્ધ તેલ/ઘી, ચણા, મસાલા",
  },
  {
    dayNameGuj: "બુધવાર",
    dayNameEng: "Wednesday",
    mdmMenuGuj: "વેજીટેબલ મુઠીયા / થેપલા અને દાળ",
    alpaharMenuGuj: "બાફેલા કઠોળ (મગ/ચણા)",
    ingredientsGuj: "ઘઉં/બેસન, મિશ્ર શાક, તેલ, તુવેર દાળ",
  },
  {
    dayNameGuj: "ગુરુવાર",
    dayNameEng: "Thursday",
    mdmMenuGuj: "દાળ-ઢોકળી / વેજીટેબલ ખીચડી",
    alpaharMenuGuj: "પૌંઆ બટાકા / વઘારેલા મમરા",
    ingredientsGuj: "ઘઉંનો લોટ, તુવેર દાળ, ચોખા, તેલ, શાકભાજી",
  },
  {
    dayNameGuj: "શુક્રવાર",
    dayNameEng: "Friday",
    mdmMenuGuj: "મિક્સ વેજ કઢી-ખીચડી / પૌંઆ",
    alpaharMenuGuj: "બાફેલી મકાઈ / ઉપમા",
    ingredientsGuj: "ચોખા, મગની દાળ, છાશ/દહીં, શાકભાજી, મસાલા",
  },
  {
    dayNameGuj: "શનિવાર",
    dayNameEng: "Saturday",
    mdmMenuGuj: "સુખડી / વેજ. પિલાઉ અને દાળ",
    alpaharMenuGuj: "વઘારેલી ખીચડી / ફળ (કેળા)",
    ingredientsGuj: "ચોખા, તુવેર દાળ, ગોળ, ઘઉંનો લોટ, તેલ",
  }
];

// Helper to create a realistic initial daily entry for today
export const createInitialDailyEntry = (dateStr: string): DailyMDMEntry => {
  const stdList = [0, 1, 2, 3, 4, 5, 6, 71, 72, 8];
  const classList: ClassSectionData[] = stdList.map((std) => {
    const stdNum = std === 71 || std === 72 ? 7 : std;
    // Generate realistic attendance (around 85-95% of enrollment)
    const factor = std === 71 ? 0.5 : std === 72 ? 0.45 : 0.9;
    
    // Enrollments roughly:
    const stK = Math.max(1, Math.round((5 + stdNum) * factor));
    const stKn = Math.max(1, Math.round((4 + stdNum) * factor));
    const obcK = Math.max(1, Math.round((7 + stdNum) * factor));
    const obcKn = Math.max(1, Math.round((6 + stdNum) * factor));
    const scK = Math.max(1, Math.round((2 + Math.floor(stdNum / 2)) * factor));
    const scKn = Math.max(1, Math.round((2 + Math.floor(stdNum / 3)) * factor));
    const othK = Math.max(1, Math.round((2) * factor));
    const othKn = Math.max(1, Math.round((2) * factor));

    const hajar: CategoryGenderCount = {
      st: { kumar: stK, kanya: stKn },
      obc: { kumar: obcK, kanya: obcKn },
      sc: { kumar: scK, kanya: scKn },
      other: { kumar: othK, kanya: othKn },
    };

    // MDM beneficiary is slightly less or equal to hajar
    const mdm: CategoryGenderCount = {
      st: { kumar: Math.max(0, stK - 1), kanya: stKn },
      obc: { kumar: obcK, kanya: Math.max(0, obcKn - 1) },
      sc: { kumar: scK, kanya: scKn },
      other: { kumar: othK, kanya: othKn },
    };

    // Alpahar beneficiary (Morning Refreshment)
    const alpahar: CategoryGenderCount = {
      st: { kumar: stK, kanya: stKn },
      obc: { kumar: obcK, kanya: obcKn },
      sc: { kumar: scK, kanya: scKn },
      other: { kumar: othK, kanya: othKn },
    };

    return {
      std,
      hajar,
      mdm,
      alpahar,
    };
  });

  return {
    id: `entry-${dateStr}`,
    date: dateStr,
    schoolName: "ભીખાપુરા પ્રાથમિક શાળા",
    udiseCode: "24170303201",
    isHoliday: false,
    menuItemServed: "દાળ-ભાત અને શાકભાજી (વેજ. પુલાવ)",
    alpaharServedItem: "ચણા ચાટ / પૌંઆ",
    notes: "મધ્યાહન ભોજન વિતરણ સમયસર અને સુચારુ રૂપે પૂર્ણ થયેલ છે.",
    classList,
    updatedAt: new Date().toISOString(),
  };
};
