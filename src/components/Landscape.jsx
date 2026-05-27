import { scoreNeighbourhood } from '../scoring';

function RadioGroup({ name, value, onChange, options }) {
  return (
    <div className="radio-group">
      {options.map(opt => (
        <div className="radio-option" key={opt.value}>
          <input
            type="radio"
            id={`${name}-${opt.value}`}
            name={name}
            value={opt.value}
            checked={value === opt.value}
            onChange={() => onChange(opt.value)}
          />
          <label htmlFor={`${name}-${opt.value}`}>{opt.label}</label>
        </div>
      ))}
    </div>
  );
}

function ScoreChip({ value }) {
  return (
    <div className="score-box highlight" style={{ marginTop: 12, display: 'inline-flex', minWidth: 140 }}>
      <span className="score-label">Score</span>
      <span className="score-value">{value}</span>
    </div>
  );
}

const snapTo20 = (v) => Math.round(parseFloat(v || 0) / 20) * 20;

export default function Landscape({ state, update, scores }) {
  const { patchSize, neighbourhood_100m, neighbourhood_1km, neighbourhood_5km,
    neighbourhood_disturbed, coreArea_distance, coreArea_disturbed } = state;

  const v100 = snapTo20(neighbourhood_100m) * 0.03;
  const v1k = snapTo20(neighbourhood_1km) * 0.04;
  const v5k = snapTo20(neighbourhood_5km) * 0.03;
  const neighRaw = v100 + v1k + v5k - (neighbourhood_disturbed ? 2 : 0);
  const neighScore = Math.round(Math.max(0, neighRaw));

  return (
    <div className="tab-content">
      <p className="hint" style={{ marginBottom: 14, fontSize: 13 }}>
        Landscape context describes the quality of the surrounding environment.
      </p>

      {/* Patch Size */}
      <div className="card">
        <div className="card-header">8. Patch Size (max 10)</div>
        <div className="card-body">
          <RadioGroup
            name="patch_size"
            value={patchSize}
            onChange={v => update('patchSize', v)}
            options={[
              { value: '<2', label: '< 2 ha' },
              { value: '2-5', label: '2–5 ha' },
              { value: '5-10', label: '5–10 ha' },
              { value: '10-20', label: '10–20 ha' },
              { value: '>=20_disturbed', label: '≥ 20 ha, significantly disturbed' },
              { value: '>=20_undisturbed', label: '≥ 20 ha, not significantly disturbed' },
            ]}
          />
          <p className="hint" style={{ marginTop: 6 }}>
            'Significantly disturbed' as per RFA 'Old Growth' analyses (roading, coupes, grazing, etc.) — effectively most patches in fragmented landscapes.
          </p>
          <ScoreChip value={scores.patchSize} />
        </div>
      </div>

      {/* Neighbourhood */}
      <div className="card">
        <div className="card-header">9. Neighbourhood Score</div>
        <div className="card-body">
          <p className="hint" style={{ marginBottom: 12 }}>
            Estimate % native vegetation within each radius. Values are snapped to nearest 20%.
          </p>

          <div className="form-row thirds">
            <div className="form-group">
              <label>% Native veg at 100 m</label>
              <input
                type="number"
                min="0"
                max="100"
                step="20"
                value={neighbourhood_100m}
                onChange={e => update('neighbourhood_100m', e.target.value)}
                placeholder="0–100"
              />
              <span className="hint">× 0.03 = <strong>{(snapTo20(neighbourhood_100m) * 0.03).toFixed(2)}</strong></span>
            </div>
            <div className="form-group">
              <label>% Native veg at 1 km</label>
              <input
                type="number"
                min="0"
                max="100"
                step="20"
                value={neighbourhood_1km}
                onChange={e => update('neighbourhood_1km', e.target.value)}
                placeholder="0–100"
              />
              <span className="hint">× 0.04 = <strong>{(snapTo20(neighbourhood_1km) * 0.04).toFixed(2)}</strong></span>
            </div>
            <div className="form-group">
              <label>% Native veg at 5 km</label>
              <input
                type="number"
                min="0"
                max="100"
                step="20"
                value={neighbourhood_5km}
                onChange={e => update('neighbourhood_5km', e.target.value)}
                placeholder="0–100"
              />
              <span className="hint">× 0.03 = <strong>{(snapTo20(neighbourhood_5km) * 0.03).toFixed(2)}</strong></span>
            </div>
          </div>

          <div className="check-group" style={{ marginTop: 10, marginBottom: 10 }}>
            <div className="check-option">
              <input
                type="checkbox"
                id="neigh_disturbed"
                checked={neighbourhood_disturbed}
                onChange={e => update('neighbourhood_disturbed', e.target.checked)}
              />
              <label htmlFor="neigh_disturbed">Subtract 2 — neighbourhood is 'significantly disturbed'</label>
            </div>
          </div>

          <div className="calc-preview">
            <strong>Calculation:</strong> {(snapTo20(neighbourhood_100m) * 0.03).toFixed(2)} + {(snapTo20(neighbourhood_1km) * 0.04).toFixed(2)} + {(snapTo20(neighbourhood_5km) * 0.03).toFixed(2)}
            {neighbourhood_disturbed ? ' − 2' : ''} = {neighRaw.toFixed(2)} → rounded = <strong>{neighScore}</strong>
          </div>
          <ScoreChip value={scores.neighbourhood} />
        </div>
      </div>

      {/* Distance to Core Area */}
      <div className="card">
        <div className="card-header">10. Distance to Core Area (max 5)</div>
        <div className="card-body">
          <div className="section-heading">Distance</div>
          <RadioGroup
            name="core_distance"
            value={coreArea_distance}
            onChange={v => update('coreArea_distance', v)}
            options={[
              { value: '>5km', label: '> 5 km' },
              { value: '1-5km', label: '1–5 km' },
              { value: '<1km', label: '< 1 km' },
              { value: 'contiguous', label: 'Contiguous' },
            ]}
          />

          <div className="section-heading" style={{ marginTop: 14 }}>Core Area Condition</div>
          <RadioGroup
            name="core_disturbed"
            value={coreArea_disturbed ? 'disturbed' : 'undisturbed'}
            onChange={v => update('coreArea_disturbed', v === 'disturbed')}
            options={[
              { value: 'undisturbed', label: 'Not significantly disturbed' },
              { value: 'disturbed', label: 'Significantly disturbed' },
            ]}
          />
          <p className="hint" style={{ marginTop: 6 }}>Core area condition defined as per RFA 'Old Growth' analyses.</p>
          <ScoreChip value={scores.coreArea} />
        </div>
      </div>

      {/* Landscape subtotal */}
      <div className="score-box highlight" style={{ marginBottom: 16 }}>
        <span className="score-label" style={{ fontSize: 14 }}>Landscape Context Score Total</span>
        <span className="score-value" style={{ fontSize: 28 }}>{scores.landscapeContext}</span>
      </div>
    </div>
  );
}
