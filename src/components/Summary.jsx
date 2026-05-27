import { LIFE_FORM_CODES } from '../scoring';

function Row({ label, max, score, note }) {
  return (
    <tr>
      <td>{label}</td>
      <td style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 12 }}>{max}</td>
      <td className="score-cell">{score}</td>
    </tr>
  );
}

export default function Summary({ state, scores }) {
  const { siteName, location, date, assessors, evc, bioregion, lifeFormRows } = state;

  const interpretScore = (total) => {
    if (total >= 80) return { label: 'Excellent', color: '#166534' };
    if (total >= 60) return { label: 'Good', color: '#15803d' };
    if (total >= 40) return { label: 'Moderate', color: '#a16207' };
    if (total >= 20) return { label: 'Poor', color: '#c2410c' };
    return { label: 'Very Poor', color: '#991b1b' };
  };

  const interp = interpretScore(scores.total);
  const speciesWithRecruitment = state.speciesRows.filter(r => r.adequateRecruitment).length;
  const totalWoodySpecies = state.speciesRows.filter(r => r.species || r.adequateRecruitment).length;

  return (
    <div className="tab-content">
      {/* Site summary */}
      <div className="card">
        <div className="card-header">Assessment Summary</div>
        <div className="card-body">
          <table style={{ width: '100%', fontSize: 13, borderCollapse: 'collapse' }}>
            <tbody>
              {[
                ['Site Name/No.', siteName],
                ['Location', location],
                ['Date', date],
                ['Assessor(s)', assessors],
                ['EVC', evc],
                ['Bioregion', bioregion],
              ].map(([k, v]) => v ? (
                <tr key={k}>
                  <td style={{ padding: '4px 8px 4px 0', fontWeight: 600, color: 'var(--text-muted)', width: '40%' }}>{k}</td>
                  <td style={{ padding: '4px 0' }}>{v}</td>
                </tr>
              ) : null)}
            </tbody>
          </table>
        </div>
      </div>

      {/* Final score */}
      <div className="card">
        <div className="card-header">Final Habitat Hectare Score</div>
        <div className="card-body">
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16, flexWrap: 'wrap' }}>
            <div className="score-box total" style={{ flex: 1, minWidth: 160 }}>
              <span className="score-label">Total Score (/ 100)</span>
              <span className="score-value">{scores.total}</span>
            </div>
            <div style={{ flex: 1, minWidth: 160, textAlign: 'center', padding: '12px', borderRadius: 8, background: interp.color + '15', border: `2px solid ${interp.color}` }}>
              <div style={{ fontSize: 22, fontWeight: 800, color: interp.color }}>{interp.label}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Condition Rating</div>
            </div>
          </div>

          <table className="summary-table">
            <thead>
              <tr>
                <th>Component</th>
                <th style={{ textAlign: 'center' }}>Max</th>
                <th style={{ textAlign: 'right' }}>Score</th>
              </tr>
            </thead>
            <tbody>
              <tr><td colSpan={3} style={{ background: 'var(--green-faint)', fontWeight: 700, fontSize: 12, color: 'var(--green-dark)', textTransform: 'uppercase', letterSpacing: '0.04em', padding: '6px 10px' }}>Site Condition Score</td></tr>
              <Row label="1. Large Trees" max={10} score={scores.largeTrees} />
              <Row label="2. Tree Canopy Cover" max={5} score={scores.canopyCover} />
              <Row label="3. Lack of Weeds" max={15} score={scores.weeds} />
              <Row label="4. Understorey Life Forms" max={25} score={scores.understorey} />
              <Row label="5. Recruitment" max={10} score={scores.recruitment} />
              <Row label="6. Organic Litter" max={5} score={scores.litter} />
              <Row label="7. Logs" max={5} score={scores.logs} />
              <tr className="subtotal-row">
                <td>Site Condition Subtotal</td>
                <td style={{ textAlign: 'center', fontSize: 12 }}>75</td>
                <td className="score-cell">{scores.siteCondition}</td>
              </tr>

              <tr><td colSpan={3} style={{ background: 'var(--green-faint)', fontWeight: 700, fontSize: 12, color: 'var(--green-dark)', textTransform: 'uppercase', letterSpacing: '0.04em', padding: '6px 10px' }}>Landscape Context Score</td></tr>
              <Row label="8. Patch Size" max={10} score={scores.patchSize} />
              <Row label="9. Neighbourhood" max="~" score={scores.neighbourhood} />
              <Row label="10. Distance to Core Area" max={5} score={scores.coreArea} />
              <tr className="subtotal-row">
                <td>Landscape Context Subtotal</td>
                <td style={{ textAlign: 'center', fontSize: 12 }}>25</td>
                <td className="score-cell">{scores.landscapeContext}</td>
              </tr>

              <tr className="total-row">
                <td>TOTAL HABITAT HECTARE SCORE</td>
                <td style={{ textAlign: 'center' }}>100</td>
                <td className="score-cell">{scores.total}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Life form summary */}
      <div className="card">
        <div className="card-header">Understorey Summary</div>
        <div className="card-body">
          {(() => {
            const active = lifeFormRows.filter(r => r.bmCover !== '' || r.bmSpp !== '');
            const present = active.filter(r => r.present);
            const modified = present.filter(r => r.modified);
            return (
              <table style={{ width: '100%', fontSize: 13, borderCollapse: 'collapse' }}>
                <tbody>
                  {[
                    ['Life forms with BM data', active.length],
                    ['Life forms present', `${present.length} (${active.length ? (present.length/active.length*100).toFixed(0) : 0}%)`],
                    ['Present & modified', `${modified.length} (${present.length ? (modified.length/present.length*100).toFixed(0) : 0}% of present)`],
                    ['Woody species with adequate recruitment', `${speciesWithRecruitment} / ${totalWoodySpecies}`],
                  ].map(([k, v]) => (
                    <tr key={k}>
                      <td style={{ padding: '4px 0', fontWeight: 500, color: 'var(--text-muted)', paddingRight: 12 }}>{k}</td>
                      <td style={{ fontWeight: 700 }}>{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            );
          })()}
        </div>
      </div>

      {/* Export actions */}
      <div className="card">
        <div className="card-header">Export</div>
        <div className="card-body" style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <button className="btn btn-secondary" onClick={() => window.print()}>
            🖨 Print / Save PDF
          </button>
          <button className="btn btn-secondary" onClick={() => {
            const data = JSON.stringify(state, null, 2);
            const blob = new Blob([data], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `HHA_${state.siteName || 'assessment'}_${state.date || 'nodate'}.json`;
            a.click();
            URL.revokeObjectURL(url);
          }}>
            ⬇ Export JSON
          </button>
        </div>
      </div>
    </div>
  );
}
