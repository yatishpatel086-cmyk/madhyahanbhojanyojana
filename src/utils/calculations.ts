import { CategoryGenderCount, ClassSectionData, DailyMDMEntry, SchoolMasterData, CategoryKey } from '../types';

export interface SectionSummary {
  kumar: number;
  kanya: number;
  st: { kumar: number; kanya: number; total: number };
  obc: { kumar: number; kanya: number; total: number };
  sc: { kumar: number; kanya: number; total: number };
  other: { kumar: number; kanya: number; total: number };
  totalST: number;
  totalOBC: number;
  totalSC: number;
  totalOther: number;
  grandTotal: number;
}

export const summarizeCategoryGender = (cg: CategoryGenderCount): SectionSummary => {
  const stKumar = cg.st?.kumar || 0;
  const stKanya = cg.st?.kanya || 0;
  const obcKumar = cg.obc?.kumar || 0;
  const obcKanya = cg.obc?.kanya || 0;
  const scKumar = cg.sc?.kumar || 0;
  const scKanya = cg.sc?.kanya || 0;
  const otherKumar = cg.other?.kumar || 0;
  const otherKanya = cg.other?.kanya || 0;

  const kumar = stKumar + obcKumar + scKumar + otherKumar;
  const kanya = stKanya + obcKanya + scKanya + otherKanya;

  const totalST = stKumar + stKanya;
  const totalOBC = obcKumar + obcKanya;
  const totalSC = scKumar + scKanya;
  const totalOther = otherKumar + otherKanya;

  const grandTotal = kumar + kanya;

  return {
    kumar,
    kanya,
    st: { kumar: stKumar, kanya: stKanya, total: totalST },
    obc: { kumar: obcKumar, kanya: obcKanya, total: totalOBC },
    sc: { kumar: scKumar, kanya: scKanya, total: totalSC },
    other: { kumar: otherKumar, kanya: otherKanya, total: totalOther },
    totalST,
    totalOBC,
    totalSC,
    totalOther,
    grandTotal,
  };
};

export const getStdLabel = (std: number | string, short = false): string => {
  if (std === 0 || std === '0') return short ? 'બાલ' : 'બાલવાટિકા';
  if (std === 71 || std === '71' || std === '7A' || std === '7-A') return short ? '૭-અ' : 'ધોરણ ૭-અ';
  if (std === 72 || std === '72' || std === '7B' || std === '7-B') return short ? '૭-બ' : 'ધોરણ ૭-બ';
  if (std === 7 || std === '7') return short ? '૭' : 'ધોરણ ૭';
  return short ? `${std}` : `ધોરણ ${std}`;
};

export const getStdSubLabel = (std: number | string): string => {
  if (std === 0 || std === '0') return '(Balvatika)';
  if (std === 71 || std === '71' || std === '7A' || std === '7-A') return '(Std 7-A)';
  if (std === 72 || std === '72' || std === '7B' || std === '7-B') return '(Std 7-B)';
  return `(Std ${std})`;
};

export interface EntryFullTotals {
  hajar: SectionSummary;
  mdm: SectionSummary;
  alpahar: SectionSummary;
  primaryHajar: number;
  primaryMdm: number;
  primaryAlpahar: number;
  upperPrimaryHajar: number;
  upperPrimaryMdm: number;
  upperPrimaryAlpahar: number;
}

export const calculateEntryTotals = (entry: DailyMDMEntry): EntryFullTotals => {
  const createEmptyCategorySum = (): CategoryGenderCount => ({
    st: { kumar: 0, kanya: 0 },
    obc: { kumar: 0, kanya: 0 },
    sc: { kumar: 0, kanya: 0 },
    other: { kumar: 0, kanya: 0 },
  });

  const hajarSum = createEmptyCategorySum();
  const mdmSum = createEmptyCategorySum();
  const alpaharSum = createEmptyCategorySum();

  let primaryHajar = 0;
  let primaryMdm = 0;
  let primaryAlpahar = 0;

  let upperPrimaryHajar = 0;
  let upperPrimaryMdm = 0;
  let upperPrimaryAlpahar = 0;

  (entry.classList || []).forEach((c) => {
    const stdNum = typeof c.std === 'number' ? (c.std === 71 || c.std === 72 ? 7 : c.std) : parseInt(String(c.std), 10) || 0;
    const isPrimary = stdNum <= 5;
    
    // Add categories
    (['st', 'obc', 'sc', 'other'] as CategoryKey[]).forEach((cat) => {
      const hK = c.hajar?.[cat]?.kumar || 0;
      const hKn = c.hajar?.[cat]?.kanya || 0;
      hajarSum[cat].kumar += hK;
      hajarSum[cat].kanya += hKn;

      const mK = c.mdm?.[cat]?.kumar || 0;
      const mKn = c.mdm?.[cat]?.kanya || 0;
      mdmSum[cat].kumar += mK;
      mdmSum[cat].kanya += mKn;

      const aK = c.alpahar?.[cat]?.kumar || 0;
      const aKn = c.alpahar?.[cat]?.kanya || 0;
      alpaharSum[cat].kumar += aK;
      alpaharSum[cat].kanya += aKn;

      const classHajar = hK + hKn;
      const classMdm = mK + mKn;
      const classAlpahar = aK + aKn;

      if (isPrimary) {
        primaryHajar += classHajar;
        primaryMdm += classMdm;
        primaryAlpahar += classAlpahar;
      } else {
        upperPrimaryHajar += classHajar;
        upperPrimaryMdm += classMdm;
        upperPrimaryAlpahar += classAlpahar;
      }
    });
  });

  return {
    hajar: summarizeCategoryGender(hajarSum),
    mdm: summarizeCategoryGender(mdmSum),
    alpahar: summarizeCategoryGender(alpaharSum),
    primaryHajar,
    primaryMdm,
    primaryAlpahar,
    upperPrimaryHajar,
    upperPrimaryMdm,
    upperPrimaryAlpahar,
  };
};

// Calculate total enrollment strength
export const calculateEnrollmentTotal = (master: SchoolMasterData) => {
  const sum = {
    st: { kumar: 0, kanya: 0 },
    obc: { kumar: 0, kanya: 0 },
    sc: { kumar: 0, kanya: 0 },
    other: { kumar: 0, kanya: 0 },
  };

  master.enrollmentList.forEach((cl) => {
    (['st', 'obc', 'sc', 'other'] as CategoryKey[]).forEach((cat) => {
      sum[cat].kumar += cl.enrolled[cat].kumar || 0;
      sum[cat].kanya += cl.enrolled[cat].kanya || 0;
    });
  });

  return summarizeCategoryGender(sum);
};

// Food Grain Usage calculation per standard (Std 1-5: 100g, Std 6-8: 150g)
export const calculateGrainConsumption = (entry: DailyMDMEntry) => {
  const totals = calculateEntryTotals(entry);
  
  const primaryCount = totals.primaryMdm;
  const upperPrimaryCount = totals.upperPrimaryMdm;

  // Norms (grams per child)
  // Primary (1-5): Wheat 60g, Rice 40g, Pulses 20g, Oil 5g
  // Upper Primary (6-8): Wheat 90g, Rice 60g, Pulses 30g, Oil 7.5g
  const primaryWheatKg = (primaryCount * 60) / 1000;
  const primaryRiceKg = (primaryCount * 40) / 1000;
  const primaryDalKg = (primaryCount * 20) / 1000;
  const primaryOilKg = (primaryCount * 5) / 1000;

  const upperWheatKg = (upperPrimaryCount * 90) / 1000;
  const upperRiceKg = (upperPrimaryCount * 60) / 1000;
  const upperDalKg = (upperPrimaryCount * 30) / 1000;
  const upperOilKg = (upperPrimaryCount * 7.5) / 1000;

  return {
    totalMeals: totals.mdm.grandTotal,
    wheatKg: +(primaryWheatKg + upperWheatKg).toFixed(2),
    riceKg: +(primaryRiceKg + upperRiceKg).toFixed(2),
    totalGrainKg: +(primaryWheatKg + upperWheatKg + primaryRiceKg + upperRiceKg).toFixed(2),
    dalKg: +(primaryDalKg + upperDalKg).toFixed(2),
    oilKg: +(primaryOilKg + upperOilKg).toFixed(2),
  };
};
