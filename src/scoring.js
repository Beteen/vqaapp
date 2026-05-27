// Habitat Hectare Vegetation Quality Assessment - Scoring logic
// Victorian methodology v1.3

export const LIFE_FORM_CODES = [
  { code: 'IT', label: 'Immature Canopy Tree', group: 'Woody' },
  { code: 'T',  label: 'Understorey Tree >5m', group: 'Woody' },
  { code: 'MT', label: 'Mallee Tree', group: 'Woody' },
  { code: 'MS', label: 'Medium Shrub 1–5m', group: 'Woody' },
  { code: 'SS', label: 'Small Shrub 0.2–1m', group: 'Woody' },
  { code: 'PS', label: 'Prostrate Shrub <20cm', group: 'Woody' },
  { code: 'LH', label: 'Herb Large >50cm', group: 'Herb' },
  { code: 'MH', label: 'Herb Medium 5–50cm', group: 'Herb' },
  { code: 'SH', label: 'Herb Small <5cm', group: 'Herb' },
  { code: 'LTG', label: 'Large Tufted Grass >1m', group: 'Graminoid' },
  { code: 'LNG', label: 'Large Non-tufted >1m', group: 'Graminoid' },
  { code: 'MTG', label: 'Medium Tufted 0.1–1m', group: 'Graminoid' },
  { code: 'MNG', label: 'Medium Non-tufted <1m', group: 'Graminoid' },
  { code: 'TTG', label: 'Tiny Tufted <10cm', group: 'Graminoid' },
  { code: 'HG',  label: 'Hummock Grass', group: 'Graminoid' },
  { code: 'GF',  label: 'Ground Fern', group: 'Other' },
  { code: 'TF',  label: 'Tree Fern / Palm', group: 'Other' },
  { code: 'SC',  label: 'Scrambler / Climber', group: 'Other' },
  { code: 'EP',  label: 'Epiphyte', group: 'Other' },
  { code: 'BL',  label: 'Bryophytes / Lichens', group: 'Other' },
  { code: 'S/C', label: 'Soil Crust', group: 'Other' },
];

// --- Large Trees ---
// rows: benchmark % category, columns: canopy health
const LARGE_TREES_TABLE = {
  'none':    { '>70': 0, '30-70': 0, '<30': 0 },
  '0-20':    { '>70': 3, '30-70': 2, '<30': 1 },
  '20-40':   { '>70': 4, '30-70': 3, '<30': 2 },
  '40-70':   { '>70': 6, '30-70': 5, '<30': 4 },
  '70-100':  { '>70': 8, '30-70': 7, '<30': 6 },
  '>=100':   { '>70': 10,'30-70': 9, '<30': 8 },
};

export function scoreLargeTrees(densityCategory, canopyHealth) {
  const row = LARGE_TREES_TABLE[densityCategory];
  if (!row) return 0;
  return row[canopyHealth] ?? 0;
}

// --- Tree Canopy Cover ---
const CANOPY_COVER_TABLE = {
  '<10':     { '>70': 0, '30-70': 0, '<30': 0 },
  '<50/>150':{ '>70': 3, '30-70': 2, '<30': 1 },
  '50-150':  { '>70': 5, '30-70': 4, '<30': 3 },
};

export function scoreCanopyCover(coverCategory, canopyHealth) {
  const row = CANOPY_COVER_TABLE[coverCategory];
  if (!row) return 0;
  return row[canopyHealth] ?? 0;
}

// --- Lack of Weeds ---
const WEEDS_TABLE = {
  '>50':  { 'none': 4, '<=50': 2, '>50ht': 0 },
  '25-50':{ 'none': 7, '<=50': 6, '>50ht': 4 },
  '5-25': { 'none':11, '<=50': 9, '>50ht': 7 },
  '<5':   { 'none':15, '<=50':13, '>50ht':11 },
};

export function scoreWeeds(coverCategory, htProportion) {
  const row = WEEDS_TABLE[coverCategory];
  if (!row) return 0;
  return row[htProportion] ?? 0;
}

// --- Understorey Life Forms ---
// Determines present/modified status for each life form
export function lifeFormIsPresent(bmCover, obsSpp, bmSpp, obsCover) {
  const bm = parseFloat(bmCover) || 0;
  const obs = parseFloat(obsCover) || 0;
  if (bm < 10) {
    return (parseFloat(obsSpp) || 0) > 0;
  } else {
    return obs >= bm * 0.1;
  }
}

export function lifeFormIsModified(bmCover, obsSpp, bmSpp, obsCover, hasReproductiveMature) {
  const bm = parseFloat(bmCover) || 0;
  const obs = parseFloat(obsCover) || 0;
  const sppRatio = bmSpp > 0 ? (parseFloat(obsSpp) || 0) / bmSpp : 1;
  if (bm < 10) {
    return sppRatio < 0.5 || !hasReproductiveMature;
  } else {
    if (obs < bm * 0.5) return true;
    if (sppRatio < 0.5) return true;
    return false;
  }
}

export function scoreUnderstorey(lifeFormRows) {
  const total = lifeFormRows.filter(r => r.bmCover !== '' || r.bmSpp !== '').length;
  if (total === 0) return 0;
  const present = lifeFormRows.filter(r => r.present).length;
  const modified = lifeFormRows.filter(r => r.present && r.modified).length;

  const pctPresent = total > 0 ? present / total : 0;
  const pctModifiedOfPresent = present > 0 ? modified / present : 0;

  if (pctPresent === 0) return 0;
  if (pctPresent < 0.5) return 5;
  if (pctPresent >= 0.5 && pctPresent < 0.9) {
    return pctModifiedOfPresent >= 0.5 ? 10 : 15;
  }
  // >= 90%
  if (pctModifiedOfPresent >= 0.5) return 15;
  if (pctModifiedOfPresent > 0) return 20;
  return 25;
}

// --- Recruitment ---
const RECRUITMENT_TABLE = {
  'no_cohort_not_episodic':        { 'high': 0, 'low': 0 },
  'no_cohort_episodic_clear':      { 'high': 0, 'low': 0 },
  'no_cohort_episodic_no_clear':   { 'high': 5, 'low': 5 },
  '<30':                           { 'high': 3, 'low': 1 },
  '30-70':                         { 'high': 6, 'low': 3 },
  '>=70':                          { 'high':10, 'low': 5 },
};

export function scoreRecruitment(cohortCategory, diversity) {
  const row = RECRUITMENT_TABLE[cohortCategory];
  if (!row) return 0;
  return row[diversity] ?? 0;
}

// --- Organic Litter ---
const LITTER_TABLE = {
  '<10':    { 'native': 0, 'nonnative': 0 },
  '<50/>150':{ 'native': 3, 'nonnative': 2 },
  '50-150': { 'native': 5, 'nonnative': 4 },
};

export function scoreLitter(coverCategory, litterType) {
  const row = LITTER_TABLE[coverCategory];
  if (!row) return 0;
  return row[litterType] ?? 0;
}

// --- Logs ---
const LOGS_TABLE = {
  '<10':  { 'present': 0, 'absent': 0 },
  '<50':  { 'present': 3, 'absent': 2 },
  '>=50': { 'present': 5, 'absent': 4 },
};

export function scoreLogs(lengthCategory, largeLogsPresent) {
  const row = LOGS_TABLE[lengthCategory];
  if (!row) return 0;
  return row[largeLogsPresent ? 'present' : 'absent'] ?? 0;
}

// --- Patch Size ---
const PATCH_SIZE_TABLE = {
  '<2': 1,
  '2-5': 2,
  '5-10': 4,
  '10-20': 6,
  '>=20_disturbed': 8,
  '>=20_undisturbed': 10,
};

export function scorePatchSize(category) {
  return PATCH_SIZE_TABLE[category] ?? 0;
}

// --- Neighbourhood ---
export function scoreNeighbourhood(pct100m, pct1km, pct5km, significantlyDisturbed) {
  const snap = (v) => Math.round(parseFloat(v) / 20) * 20;
  const v100 = snap(pct100m) * 0.03;
  const v1k  = snap(pct1km)  * 0.04;
  const v5k  = snap(pct5km)  * 0.03;
  let total = v100 + v1k + v5k;
  if (significantlyDisturbed) total -= 2;
  return Math.round(Math.max(0, total));
}

// --- Distance to Core Area ---
const CORE_AREA_TABLE = {
  '>5km':       { 'undisturbed': 0, 'disturbed': 0 },
  '1-5km':      { 'undisturbed': 2, 'disturbed': 1 },
  '<1km':       { 'undisturbed': 4, 'disturbed': 3 },
  'contiguous': { 'undisturbed': 5, 'disturbed': 4 },
};

export function scoreCoreArea(distanceCategory, coreAreaDisturbed) {
  const row = CORE_AREA_TABLE[distanceCategory];
  if (!row) return 0;
  return row[coreAreaDisturbed ? 'disturbed' : 'undisturbed'] ?? 0;
}

export function calcSiteConditionScore(scores) {
  return (scores.largeTrees || 0) +
    (scores.canopyCover || 0) +
    (scores.weeds || 0) +
    (scores.understorey || 0) +
    (scores.recruitment || 0) +
    (scores.litter || 0) +
    (scores.logs || 0);
}

export function calcLandscapeContextScore(scores) {
  return (scores.patchSize || 0) +
    (scores.neighbourhood || 0) +
    (scores.coreArea || 0);
}

export function calcTotal(siteCondition, landscapeContext) {
  return siteCondition + landscapeContext;
}
