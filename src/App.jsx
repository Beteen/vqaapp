import { useState, useMemo } from 'react';
import './index.css';

import { useAssessmentStore } from './store';
import {
  scoreLargeTrees,
  scoreCanopyCover,
  scoreWeeds,
  scoreUnderstorey,
  scoreRecruitment,
  scoreLitter,
  scoreLogs,
  scorePatchSize,
  scoreNeighbourhood,
  scoreCoreArea,
  calcSiteConditionScore,
  calcLandscapeContextScore,
  calcTotal,
} from './scoring';

import SiteDetails from './components/SiteDetails';
import LifeForms from './components/LifeForms';
import FieldData from './components/FieldData';
import SiteCondition from './components/SiteCondition';
import Landscape from './components/Landscape';
import Summary from './components/Summary';

const TABS = [
  { id: 'site', label: 'Site Details' },
  { id: 'lifeforms', label: 'Life Forms' },
  { id: 'fielddata', label: 'Field Data' },
  { id: 'condition', label: 'Site Condition' },
  { id: 'landscape', label: 'Landscape' },
  { id: 'summary', label: 'Summary' },
];

function MenuModal({ onClose, saveNew, getSavedAssessments, loadSaved, deleteSaved, reset }) {
  const [view, setView] = useState('main');
  const saved = getSavedAssessments();

  if (view === 'load') {
    return (
      <div className="overlay" onClick={onClose}>
        <div className="modal" onClick={e => e.stopPropagation()}>
          <div className="modal-title">Load Saved Assessment</div>
          {saved.length === 0 ? (
            <p className="hint">No saved assessments found.</p>
          ) : (
            saved.map(s => (
              <div key={s.key} style={{ display: 'flex', gap: 8, marginBottom: 8, alignItems: 'center' }}>
                <button className="btn btn-secondary" style={{ flex: 1, justifyContent: 'flex-start' }}
                  onClick={() => { loadSaved(s.key); onClose(); }}>
                  <span style={{ fontWeight: 700 }}>{s.siteName || 'Unnamed'}</span>
                  <span style={{ color: 'var(--text-muted)', marginLeft: 8, fontSize: 12 }}>{s.date}</span>
                </button>
                <button className="btn btn-danger btn-sm" onClick={() => { deleteSaved(s.key); setView('load'); }}>✕</button>
              </div>
            ))
          )}
          <button className="btn btn-secondary" style={{ marginTop: 12, width: '100%' }} onClick={() => setView('main')}>← Back</button>
        </div>
      </div>
    );
  }

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-title">Menu</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button className="btn btn-primary" onClick={() => { saveNew(); onClose(); }}>
            💾 Save Current Assessment
          </button>
          <button className="btn btn-secondary" onClick={() => setView('load')}>
            📂 Load Saved Assessment
          </button>
          <button className="btn btn-secondary" onClick={() => {
            if (window.confirm('Start a new blank assessment? Unsaved data will be lost.')) {
              reset();
              onClose();
            }
          }}>
            ➕ New Assessment
          </button>
          <div className="divider" />
          <p className="hint" style={{ fontSize: 12 }}>
            Habitat Hectare Assessment v1.3 — Victorian methodology (DSE October 2004).
            All data is stored locally on your device.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState('site');
  const [menuOpen, setMenuOpen] = useState(false);

  const {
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
  } = useAssessmentStore();

  const scores = useMemo(() => {
    const largeTrees = scoreLargeTrees(state.largeTrees_density, state.largeTrees_canopyHealth);
    const canopyCover = scoreCanopyCover(state.canopy_cover, state.canopy_health);
    const weeds = scoreWeeds(state.weeds_cover, state.weeds_ht);
    const understorey = scoreUnderstorey(state.lifeFormRows);
    const recruitment = scoreRecruitment(state.recruitment_cohort, state.recruitment_diversity);
    const litter = scoreLitter(state.litter_cover, state.litter_type);
    const logs = scoreLogs(state.logs_length, state.logs_largeLogsPresent);
    const patchSize = scorePatchSize(state.patchSize);
    const neighbourhood = scoreNeighbourhood(
      state.neighbourhood_100m,
      state.neighbourhood_1km,
      state.neighbourhood_5km,
      state.neighbourhood_disturbed
    );
    const coreArea = scoreCoreArea(state.coreArea_distance, state.coreArea_disturbed);

    const siteCondition = calcSiteConditionScore({ largeTrees, canopyCover, weeds, understorey, recruitment, litter, logs });
    const landscapeContext = calcLandscapeContextScore({ patchSize, neighbourhood, coreArea });
    const total = calcTotal(siteCondition, landscapeContext);

    return { largeTrees, canopyCover, weeds, understorey, recruitment, litter, logs, patchSize, neighbourhood, coreArea, siteCondition, landscapeContext, total };
  }, [state]);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1>Habitat Hectare</h1>
          <div className="subtitle">Vegetation Quality Assessment v1.3</div>
        </div>
        <div className="header-actions">
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', marginRight: 4 }}>
            <span style={{ fontSize: 10, opacity: 0.7 }}>Total Score</span>
            <span style={{ fontSize: 22, fontWeight: 800, lineHeight: 1 }}>
              {scores.total}
              <span style={{ fontSize: 12, opacity: 0.7 }}>/100</span>
            </span>
          </div>
          <button className="btn-icon" onClick={() => setMenuOpen(true)} aria-label="Menu">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
        </div>
      </header>

      <nav className="tab-bar">
        {TABS.map(t => (
          <button
            key={t.id}
            className={`tab-btn ${tab === t.id ? 'active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <main className="app-body">
        {tab === 'site' && <SiteDetails state={state} update={update} />}
        {tab === 'lifeforms' && <LifeForms state={state} updateLifeFormRow={updateLifeFormRow} updateSpeciesRow={updateSpeciesRow} />}
        {tab === 'fielddata' && <FieldData state={state} update={update} updateWeedRow={updateWeedRow} updateCoverEstObs={updateCoverEstObs} />}
        {tab === 'condition' && <SiteCondition state={state} update={update} scores={scores} />}
        {tab === 'landscape' && <Landscape state={state} update={update} scores={scores} />}
        {tab === 'summary' && <Summary state={state} scores={scores} />}
      </main>

      {menuOpen && (
        <MenuModal
          onClose={() => setMenuOpen(false)}
          saveNew={saveNew}
          getSavedAssessments={getSavedAssessments}
          loadSaved={loadSaved}
          deleteSaved={deleteSaved}
          reset={reset}
        />
      )}
    </div>
  );
}
