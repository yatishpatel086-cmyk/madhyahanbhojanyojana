/**
 * Types for Bhikhapura Primary School MDM Attendance App
 */

export type CategoryKey = 'st' | 'obc' | 'sc' | 'other';
export type GenderKey = 'kumar' | 'kanya';
export type SectionKey = 'hajar' | 'mdm' | 'alpahar'; // 1. Hajar (Present), 2. MDM Beneficiary, 3. Alpahar (Morning Snack)

export interface CategoryGenderCount {
  st: { kumar: number; kanya: number };
  obc: { kumar: number; kanya: number };
  sc: { kumar: number; kanya: number };
  other: { kumar: number; kanya: number };
}

export interface ClassSectionData {
  std: number; // 1 to 8
  hajar: CategoryGenderCount;   // હાજર વિદ્યાર્થીઓ
  mdm: CategoryGenderCount;     // મધ્યાહન ભોજન લાભાર્થી
  alpahar: CategoryGenderCount; // અલ્પહાર લાભાર્થી
}

export interface DailyMDMEntry {
  id: string;
  date: string; // YYYY-MM-DD format
  schoolName: string;
  udiseCode: string;
  isHoliday?: boolean;
  holidayReason?: string;
  menuItemServed?: string;
  alpaharServedItem?: string;
  notes?: string;
  classList: ClassSectionData[];
  updatedAt: string;
}

export interface EnrollmentCategoryData {
  st: { kumar: number; kanya: number };
  obc: { kumar: number; kanya: number };
  sc: { kumar: number; kanya: number };
  other: { kumar: number; kanya: number };
}

export interface ClassEnrollment {
  std: number;
  enrolled: EnrollmentCategoryData;
}

export interface SchoolMasterData {
  schoolName: string; // ભીખાપુરા પ્રાથમિક શાળા
  udiseCode: string;  // e.g. 24190104501
  clusterName: string; // CRC Center
  blockName: string;   // Taluka / Block
  districtName: string; // District
  headmasterName: string;
  mdmInchargeName: string;
  cookName: string;
  enrollmentList: ClassEnrollment[];
}

export interface WeeklyMenuItem {
  dayNameGuj: string; // સોમવાર, મંગળવાર...
  dayNameEng: string; // Monday, Tuesday...
  mdmMenuGuj: string; // e.g., મિશ્ર દાળ-ભાત, મુઠીયા
  alpaharMenuGuj: string; // e.g., ઉપમા, મિક્સ કઠોળ
  ingredientsGuj: string;
}

export interface GrainNorm {
  stdGroup: 'primary' | 'upperPrimary'; // 1-5 or 6-8
  wheatGramPerChild: number; // 1-5: 100g or specific
  riceGramPerChild: number;
  pulsesGramPerChild: number;
  oilGramPerChild: number;
}
