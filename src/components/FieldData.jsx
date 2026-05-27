function CoverEstRow({ label, bmValue, bmOnChange, obsValues, obsOnChange }) {
  return (
    <tr>
      <td style={{ fontWeight: 500, fontSize: 13, paddingRight: 8 }}>{label}</td>
      <td>
        <input
          type="number"
          min="0"
          max="100"
          value={bmValue}
          onChange={e => bmOnChange(e.target.value)}
          placeholder="—"
          style={{ width: 56 }}
        />
      </td>
      {obsValues.map((v, i) => (
        <td key={i}>
          <input
            type="number"
            min="0"
            max="100"
            value={v}
            onChange={e => obsOnChange(i, e.target.value)}
            placeholder="—"
            style={{ width: 56 }}
          />
        </td>
      ))}
      <td style={{ fontWeight: 700, color: 'var(--green-dark)', textAlign: 'right', paddingLeft: 8, fontSize: 14 }}>
        {(() => {
          const vals = obsValues.map(v => parseFloat(v) || 0).filter(v => v > 0);
          if (vals.length === 0) return '—';
          return (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1) + '%';
        })()}
      </td>
    </tr>
  );
}

export default function FieldData({ state, update, updateWeedRow, updateCoverEstObs }) {
  const { weedRows, coverEst_canopyBm, coverEst_canopyObs, coverEst_litterBm, coverEst_litterObs,
    coverEst_weedTotal, coverEst_weedHT } = state;

  return (
    <div className="tab-content">
      {/* Cover Estimates */}
      <div className="card">
        <div className="card-header">Cover Estimates</div>
        <div className="card-body" style={{ padding: 0 }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 500 }}>
              <thead>
                <tr style={{ background: 'var(--green-pale)' }}>
                  <th style={{ padding: '8px', textAlign: 'left', fontSize: 11, textTransform: 'uppercase', color: 'var(--green-dark)' }}>Type</th>
                  <th style={{ padding: '8px', fontSize: 11, textTransform: 'uppercase', color: 'var(--green-dark)', whiteSpace: 'nowrap' }}>BM %</th>
                  <th colSpan={5} style={{ padding: '8px', fontSize: 11, textTransform: 'uppercase', color: 'var(--green-dark)', textAlign: 'center' }}>Estimates</th>
                  <th style={{ padding: '8px', fontSize: 11, textTransform: 'uppercase', color: 'var(--green-dark)', textAlign: 'right', whiteSpace: 'nowrap' }}>Avg %</th>
                </tr>
              </thead>
              <tbody>
                <CoverEstRow
                  label="Canopy cover"
                  bmValue={coverEst_canopyBm}
                  bmOnChange={v => update('coverEst_canopyBm', v)}
                  obsValues={coverEst_canopyObs}
                  obsOnChange={(i, v) => updateCoverEstObs('coverEst_canopyObs', i, v)}
                />
                <CoverEstRow
                  label="Organic litter"
                  bmValue={coverEst_litterBm}
                  bmOnChange={v => update('coverEst_litterBm', v)}
                  obsValues={coverEst_litterObs}
                  obsOnChange={(i, v) => updateCoverEstObs('coverEst_litterObs', i, v)}
                />
                <CoverEstRow
                  label="Total weed cover"
                  bmValue=""
                  bmOnChange={() => {}}
                  obsValues={coverEst_weedTotal}
                  obsOnChange={(i, v) => updateCoverEstObs('coverEst_weedTotal', i, v)}
                />
                <CoverEstRow
                  label="High threat weed cover"
                  bmValue=""
                  bmOnChange={() => {}}
                  obsValues={coverEst_weedHT}
                  obsOnChange={(i, v) => updateCoverEstObs('coverEst_weedHT', i, v)}
                />
              </tbody>
            </table>
          </div>
          <div style={{ padding: '10px 14px' }}>
            <p className="hint">Take multiple point estimates across the site and average them. BM = benchmark value from EVC benchmark description.</p>
          </div>
        </div>
      </div>

      {/* Weeds */}
      <div className="card">
        <div className="card-header">Weed Species Recorded</div>
        <div className="card-body">
          <p className="hint" style={{ marginBottom: 12 }}>
            List all weed species present. Mark HT (High Threat) if the species can out-compete and substantially reduce one or more indigenous life forms — refer to EVC benchmark.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8, marginBottom: 6 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.03em' }}>Species</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.03em' }}>HT?</span>
          </div>
          {weedRows.map((row, i) => (
            <div className="weed-row" key={i}>
              <input
                type="text"
                value={row.species}
                onChange={e => updateWeedRow(i, 'species', e.target.value)}
                placeholder={`Weed species ${i + 1}`}
              />
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', textTransform: 'none', letterSpacing: 0, fontWeight: 500, fontSize: 13, color: row.ht ? 'var(--orange)' : 'var(--text-muted)', userSelect: 'none' }}>
                <input
                  type="checkbox"
                  checked={row.ht}
                  onChange={e => updateWeedRow(i, 'ht', e.target.checked)}
                  style={{ width: 18, height: 18 }}
                />
                HT
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Large Tree Count */}
      <div className="card">
        <div className="card-header">Large Tree Count</div>
        <div className="card-body">
          <div className="form-row">
            <div className="form-group">
              <label>Benchmark no./ha</label>
              <input
                type="number"
                min="0"
                value={state.lt_bmPerHa}
                onChange={e => update('lt_bmPerHa', e.target.value)}
                placeholder="e.g. 10"
              />
            </div>
            <div className="form-group">
              <label>Benchmark DBH (cm)</label>
              <input
                type="number"
                min="0"
                value={state.lt_bmDbh}
                onChange={e => update('lt_bmDbh', e.target.value)}
                placeholder="e.g. 50"
              />
            </div>
          </div>
          <div className="form-group" style={{ marginBottom: 12 }}>
            <label>DBHs or running count of LOTs (field notes)</label>
            <textarea
              value={state.lt_countNotes}
              onChange={e => update('lt_countNotes', e.target.value)}
              placeholder="e.g. 65, 72, 88, 54, 91..."
              rows={3}
              style={{ resize: 'vertical' }}
            />
          </div>
          <div className="form-group">
            <label>Total Large Trees / ha</label>
            <input
              type="number"
              min="0"
              value={state.lt_totalPerHa}
              onChange={e => update('lt_totalPerHa', e.target.value)}
              placeholder="Calculated total"
            />
          </div>
          <p className="hint" style={{ marginTop: 8 }}>
            Large trees = diameter at breast height (dbh) ≥ benchmark dbh from EVC description.
          </p>
        </div>
      </div>

      {/* Logs */}
      <div className="card">
        <div className="card-header">Log Measurements</div>
        <div className="card-body">
          <div className="form-row">
            <div className="form-group">
              <label>Benchmark length (m/0.1ha)</label>
              <input
                type="number"
                min="0"
                value={state.logs_bmM01ha}
                onChange={e => update('logs_bmM01ha', e.target.value)}
                placeholder="e.g. 15"
              />
            </div>
            <div className="form-group">
              <label>Benchmark large log diameter (cm)</label>
              <input
                type="number"
                min="0"
                value={state.logs_bmLargeLogCm}
                onChange={e => update('logs_bmLargeLogCm', e.target.value)}
                placeholder="e.g. 25"
              />
            </div>
          </div>

          <div className="section-heading" style={{ marginTop: 8 }}>Logs (&gt;10 cm &amp; &lt;50% BM LT DBH)</div>
          <div className="form-row">
            <div className="form-group">
              <label>Running log count (field notes)</label>
              <textarea
                value={state.logs_smallCount}
                onChange={e => update('logs_smallCount', e.target.value)}
                placeholder="e.g. 2.3, 1.8, 4.1..."
                rows={2}
                style={{ resize: 'vertical' }}
              />
            </div>
            <div className="form-group">
              <label>Total (m)</label>
              <input
                type="number"
                min="0"
                value={state.logs_smallTotal}
                onChange={e => update('logs_smallTotal', e.target.value)}
                placeholder="Sum"
              />
            </div>
          </div>

          <div className="section-heading">Large Logs (≥50% BM LT DBH)</div>
          <div className="form-row">
            <div className="form-group">
              <label>Running log count (field notes)</label>
              <textarea
                value={state.logs_largeCount}
                onChange={e => update('logs_largeCount', e.target.value)}
                placeholder="e.g. 3.5, 2.2..."
                rows={2}
                style={{ resize: 'vertical' }}
              />
            </div>
            <div className="form-group">
              <label>Total (m)</label>
              <input
                type="number"
                min="0"
                value={state.logs_largeTotal}
                onChange={e => update('logs_largeTotal', e.target.value)}
                placeholder="Sum"
              />
            </div>
          </div>
          <p className="hint">
            Large logs present if total large log length ≥ 25% of EVC benchmark log length.
            Large logs absent if &lt; 25% of benchmark.
          </p>
        </div>
      </div>
    </div>
  );
}
