import { useState, useEffect, useCallback } from 'react';
import { LIFE_FORM_CODES } from './scoring';

const STORAGE_KEY = 'hha_assessment_v1';

const defaultLifeFormRow = (code) => ({
  code,
  bmSpp: '',
  obsSpp: '',
  bmCover: '',
  obsCover: '',
  present: false,
  modified: false,
});

const defaultWeedRow = () => ({ species: '', ht: false });
const defaultSpeciesRow = () => ({ species: '', adequateRecruitment: false });

export const defaultState = () => ({
  // Site info
  siteName: '',
  location: '',
  date: new Date().toISOString().slice(0, 10),
  assessors: '',
  mapName: '',
  amgMga: '',
  tenure: '',
  evc: '',
  bioregion: '',

  // Large Trees
  largeTrees_density: '',
  largeTrees_canopyHealth: '',

  // Tree Canopy Cover
  canopy_cover: '',
  canopy_health: '',

  // Weeds
  weeds_cover: '',
  weeds_ht: '',

  // Understorey Life Forms
  lifeFormRows: LIFE_FORM_CODES.map(lf => defaultLifeFormRow(lf.code)),

  // Recruitment
  recruitment_diversity: '',
  recruitment_cohort: '',

  // Species Recruitment table
  speciesRows: Array(12).fill(null).map(defaultSpeciesRow),

  // Organic Litter
  litter_cover: '',
  litter_type: '',

  // Logs
  logs_length: '',
  logs_largeLogsPresent: null,

  // Patch Size
  patchSize: '',

  // Neighbourhood
  neighbourhood_100m: '',
  neighbourhood_1km: '',
  neighbourhood_5km: '',
  neighbourhood_disturbed: false,

  // Core Area
  coreArea_distance: '',
  coreArea_disturbed: false,

  // Cover Estimates (from life form sheet)
  coverEst_canopyBm: '',
  coverEst_canopyObs: ['', '', '', '', ''],
  coverEst_litterBm: '',
  coverEst_litterObs: ['', '', '', '', ''],
  coverEst_weedTotal: ['', '', '', '', ''],
  coverEst_weedHT: ['', '', '', '', ''],

  // Weed species list
  weedRows: Array(12).fill(null).map(defaultWeedRow),

  // Large Tree count
  lt_bmPerHa: '',
  lt_bmDbh: '',
  lt_countNotes: '',
  lt_totalPerHa: '',

  // Logs measurements
  logs_bmM01ha: '',
  logs_bmLargeLogCm: '',
  logs_smallCount: '',
  logs_smallTotal: '',
  logs_largeCount: '',
  logs_largeTotal: '',
});

export function useAssessmentStore() {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Merge with defaults to handle schema additions
        const defaults = defaultState();
        return { ...defaults, ...parsed, lifeFormRows: defaults.lifeFormRows.map((def, i) => ({
          ...def,
          ...(parsed.lifeFormRows?.[i] || {}),
        })) };
      }
    } catch {}
    return defaultState();
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  const update = useCallback((field, value) => {
    setState(s => ({ ...s, [field]: value }));
  }, []);

  const updateLifeFormRow = useCallback((index, field, value) => {
    setState(s => {
      const rows = [...s.lifeFormRows];
      rows[index] = { ...rows[index], [field]: value };
      return { ...s, lifeFormRows: rows };
    });
  }, []);

  const updateSpeciesRow = useCallback((index, field, value) => {
    setState(s => {
      const rows = [...s.speciesRows];
      rows[index] = { ...rows[index], [field]: value };
      return { ...s, speciesRows: rows };
    });
  }, []);

  const updateWeedRow = useCallback((index, field, value) => {
    setState(s => {
      const rows = [...s.weedRows];
      rows[index] = { ...rows[index], [field]: value };
      return { ...s, weedRows: rows };
    });
  }, []);

  const updateCoverEstObs = useCallback((field, index, value) => {
    setState(s => {
      const arr = [...(s[field] || [])];
      arr[index] = value;
      return { ...s, [field]: arr };
    });
  }, []);

  const reset = useCallback(() => {
    setState(defaultState());
  }, []);

  const saveNew = useCallback(() => {
    const key = `hha_saved_${Date.now()}`;
    localStorage.setItem(key, JSON.stringify(state));
    return key;
  }, [state]);

  const getSavedAssessments = useCallback(() => {
    const keys = Object.keys(localStorage).filter(k => k.startsWith('hha_saved_'));
    return keys.map(k => {
      try {
        const d = JSON.parse(localStorage.getItem(k));
        return { key: k, siteName: d.siteName || 'Unnamed', date: d.date || '' };
      } catch { return null; }
    }).filter(Boolean).sort((a, b) => b.key.localeCompare(a.key));
  }, []);

  const loadSaved = useCallback((key) => {
    try {
      const d = JSON.parse(localStorage.getItem(key));
      const defaults = defaultState();
      setState({ ...defaults, ...d, lifeFormRows: defaults.lifeFormRows.map((def, i) => ({
        ...def,
        ...(d.lifeFormRows?.[i] || {}),
      })) });
    } catch {}
  }, []);

  const deleteSaved = useCallback((key) => {
    localStorage.removeItem(key);
  }, []);

  return {
    state,
    update,
    updateLifeFormRow,
    updateSpeciesRow,
    updateWeedRow,
    updateCoverEstObs,
    reset,
    saveNew,
    getSavedAssessments,
    loadSaved,
    deleteSaved,
  };
}
