import { LIFE_FORM_CODES } from '../scoring';

function ToggleCheck({ checked, onChange, className = '' }) {
  return (
    <button
      type="button"
      className={`toggle-check ${checked ? 'checked' : ''} ${className}`}
      onClick={() => onChange(!checked)}
      aria-label={checked ? 'Checked' : 'Unchecked'}
    >
      {checked ? '✓' : ''}
    </button>
  );
}

const groups = ['Woody', 'Herb', 'Graminoid', 'Other'];

export default function LifeForms({ state, updateLifeFormRow, updateSpeciesRow }) {
  const { lifeFormRows, speciesRows } = state;

  return (
    <div className="tab-content">
      <div className="card">
        <div className="card-header">Life Form Checklist</div>
        <div className="card-body" style={{ padding: 0 }}>
          <div className="lf-table-wrapper" style={{ margin: 0 }}>
            <table className="lf-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Life Form</th>
                  <th style={{ minWidth: 52 }}>BM spp</th>
                  <th style={{ minWidth: 52 }}>Obs spp</th>
                  <th style={{ minWidth: 60 }}>BM % cov</th>
                  <th style={{ minWidth: 60 }}>Obs % cov</th>
                  <th style={{ textAlign: 'center' }}>Present</th>
                  <th style={{ textAlign: 'center' }}>Modified</th>
                </tr>
              </thead>
              <tbody>
                {LIFE_FORM_CODES.map((lf, i) => {
                  const prevGroup = i > 0 ? LIFE_FORM_CODES[i - 1].group : null;
                  const showGroupHeader = lf.group !== prevGroup;
                  const row = lifeFormRows[i];
                  return (
                    <>
                      {showGroupHeader && (
                        <tr key={`group-${lf.group}`}>
                          <td colSpan={8} className="group-label">{lf.group}</td>
                        </tr>
                      )}
                      <tr key={lf.code}>
                        <td className="lf-code-cell">{lf.code}</td>
                        <td className="lf-label-cell">{lf.label}</td>
                        <td>
                          <input
                            type="number"
                            min="0"
                            value={row.bmSpp}
                            onChange={e => updateLifeFormRow(i, 'bmSpp', e.target.value)}
                            placeholder="—"
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            min="0"
                            value={row.obsSpp}
                            onChange={e => updateLifeFormRow(i, 'obsSpp', e.target.value)}
                            placeholder="—"
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={row.bmCover}
                            onChange={e => updateLifeFormRow(i, 'bmCover', e.target.value)}
                            placeholder="—"
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={row.obsCover}
                            onChange={e => updateLifeFormRow(i, 'obsCover', e.target.value)}
                            placeholder="—"
                          />
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <ToggleCheck
                            checked={row.present}
                            onChange={v => updateLifeFormRow(i, 'present', v)}
                          />
                        </td>
                        <td style={{ textAlign: 'center' }}>
                          <ToggleCheck
                            checked={row.modified}
                            onChange={v => row.present && updateLifeFormRow(i, 'modified', v)}
                            className={row.present ? 'modified' : ''}
                          />
                        </td>
                      </tr>
                    </>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="card-body">
            <p className="hint">
              <strong>Present:</strong> For BM cover &lt;10% — any specimens observed. For BM cover ≥10% — occupies ≥10% of benchmark cover.<br />
              <strong>Modified</strong> (only if present): BM cover &lt;10%: &lt;50% of BM species diversity or no reproductively-mature specimens. BM cover ≥10%: &lt;50% BM cover, &lt;50% BM species diversity, or ≥50% cover due to immature canopy specimens.
            </p>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">Species Recruitment (Woody Species)</div>
        <div className="card-body">
          <p className="hint" style={{ marginBottom: 10 }}>
            Record all woody species observed in the habitat zone. Tick if adequate recruitment is present.
          </p>
          <div style={{ marginBottom: 8, display: 'grid', gridTemplateColumns: '1fr auto', gap: 8, fontWeight: 700, fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
            <span>Species Name</span>
            <span>Adeq. Recruitment</span>
          </div>
          <div style={{ marginBottom: 8 }}>
            <div className="weed-row" style={{ fontWeight: 600, background: 'var(--green-faint)', padding: '6px 0', borderRadius: 4, paddingLeft: 8 }}>
              <span style={{ fontSize: 13 }}>Eucalypt canopy (combined species)</span>
              <ToggleCheck
                checked={speciesRows[0]?.adequateRecruitment || false}
                onChange={v => updateSpeciesRow(0, 'adequateRecruitment', v)}
              />
            </div>
          </div>
          {speciesRows.slice(1).map((row, i) => (
            <div className="weed-row" key={i + 1}>
              <input
                type="text"
                value={row.species}
                onChange={e => updateSpeciesRow(i + 1, 'species', e.target.value)}
                placeholder={`Species ${i + 1}`}
              />
              <ToggleCheck
                checked={row.adequateRecruitment}
                onChange={v => updateSpeciesRow(i + 1, 'adequateRecruitment', v)}
              />
            </div>
          ))}
          <p className="hint" style={{ marginTop: 8 }}>
            Number of woody species in EVC benchmark (shrub layer and taller): <strong>{state.lt_bmPerHa || '—'}</strong>
          </p>
        </div>
      </div>
    </div>
  );
}
