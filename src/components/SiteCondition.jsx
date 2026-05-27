import {
  scoreLargeTrees,
  scoreCanopyCover,
  scoreWeeds,
  scoreUnderstorey,
  scoreRecruitment,
  scoreLitter,
  scoreLogs,
} from '../scoring';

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

export default function SiteCondition({ state, update, scores }) {
  const { largeTrees_density, largeTrees_canopyHealth, canopy_cover, canopy_health,
    weeds_cover, weeds_ht, recruitment_diversity, recruitment_cohort,
    litter_cover, litter_type, logs_length, lifeFormRows } = state;

  // Derive logs large present from stored field data
  const largeLogsBm = parseFloat(state.logs_bmM01ha) || 0;
  const largeLogsTotal = parseFloat(state.logs_largeTotal) || 0;
  const largeLogsPresent = largeLogsBm > 0
    ? largeLogsTotal >= largeLogsBm * 0.1 * 0.25
    : state.logs_largeLogsPresent;

  return (
    <div className="tab-content">
      <p className="hint" style={{ marginBottom: 14, fontSize: 13 }}>
        Select the appropriate category for each component. Scores are calculated automatically.
      </p>

      {/* Large Trees */}
      <div className="card">
        <div className="card-header">1. Large Trees (max 10)</div>
        <div className="card-body">
          <div className="section-heading">Density (% of benchmark no./ha)</div>
          <RadioGroup
            name="lt_density"
            value={largeTrees_density}
            onChange={v => update('largeTrees_density', v)}
            options={[
              { value: 'none', label: 'None present' },
              { value: '0-20', label: '>0–20%' },
              { value: '20-40', label: '>20–40%' },
              { value: '40-70', label: '>40–70%' },
              { value: '70-100', label: '>70–100%' },
              { value: '>=100', label: '≥ Benchmark' },
            ]}
          />

          <div className="section-heading" style={{ marginTop: 14 }}>% Canopy Health</div>
          <RadioGroup
            name="lt_health"
            value={largeTrees_canopyHealth}
            onChange={v => update('largeTrees_canopyHealth', v)}
            options={[
              { value: '>70', label: '> 70%' },
              { value: '30-70', label: '30–70%' },
              { value: '<30', label: '< 30%' },
            ]}
          />
          <p className="hint" style={{ marginTop: 6 }}>Proportion of expected healthy canopy cover that is present (not missing due to tree death, decline, or mistletoe).</p>
          <ScoreChip value={scores.largeTrees} />
        </div>
      </div>

      {/* Tree Canopy Cover */}
      <div className="card">
        <div className="card-header">2. Tree Canopy Cover (max 5)</div>
        <div className="card-body">
          <div className="section-heading">Cover (% of benchmark)</div>
          <RadioGroup
            name="cc_cover"
            value={canopy_cover}
            onChange={v => update('canopy_cover', v)}
            options={[
              { value: '<10', label: '< 10% of BM cover' },
              { value: '<50/>150', label: '< 50% or > 150% of BM cover' },
              { value: '50-150', label: '≥ 50% or ≤ 150% of BM cover' },
            ]}
          />

          <div className="section-heading" style={{ marginTop: 14 }}>% Canopy Health</div>
          <RadioGroup
            name="cc_health"
            value={canopy_health}
            onChange={v => update('canopy_health', v)}
            options={[
              { value: '>70', label: '> 70%' },
              { value: '30-70', label: '30–70%' },
              { value: '<30', label: '< 30%' },
            ]}
          />
          <p className="hint" style={{ marginTop: 6 }}>Tree canopy = species reaching ≥ 80% of mature height.</p>
          <ScoreChip value={scores.canopyCover} />
        </div>
      </div>

      {/* Lack of Weeds */}
      <div className="card">
        <div className="card-header">3. Lack of Weeds (max 15)</div>
        <div className="card-body">
          <div className="section-heading">Total Weed Cover</div>
          <RadioGroup
            name="weed_cover"
            value={weeds_cover}
            onChange={v => update('weeds_cover', v)}
            options={[
              { value: '<5', label: '< 5% cover' },
              { value: '5-25', label: '5–25% cover' },
              { value: '25-50', label: '25–50% cover' },
              { value: '>50', label: '> 50% cover' },
            ]}
          />

          <div className="section-heading" style={{ marginTop: 14 }}>Proportion due to High-Threat Weeds</div>
          <RadioGroup
            name="weed_ht"
            value={weeds_ht}
            onChange={v => update('weeds_ht', v)}
            options={[
              { value: 'none', label: 'None' },
              { value: '<=50', label: '≤ 50%' },
              { value: '>50ht', label: '> 50%' },
            ]}
          />
          <p className="hint" style={{ marginTop: 6 }}>High-threat weeds: introduced species able to out-compete and substantially reduce indigenous life forms. See EVC benchmark.</p>
          {weeds_cover === '<5' && weeds_ht === 'none' && (
            <p className="hint" style={{ marginTop: 6, color: 'var(--orange)' }}>
              Note: If total weed cover is negligible (&lt;1%) but high-threat species are present, score = 13 (select ≤50% HT).
            </p>
          )}
          <ScoreChip value={scores.weeds} />
        </div>
      </div>

      {/* Understorey */}
      <div className="card">
        <div className="card-header">4. Understorey Life Forms (max 25)</div>
        <div className="card-body">
          <p className="hint" style={{ marginBottom: 10 }}>
            Based on data entered in the <strong>Life Forms</strong> tab. Tick Present/Modified for each life form there.
          </p>
          {(() => {
            const active = lifeFormRows.filter(r => r.bmCover !== '' || r.bmSpp !== '');
            const present = active.filter(r => r.present);
            const modified = present.filter(r => r.modified);
            const pct = active.length > 0 ? (present.length / active.length * 100).toFixed(0) : 0;
            return (
              <div className="calc-preview">
                <strong>Life forms with benchmark data:</strong> {active.length}<br />
                <strong>Present:</strong> {present.length} ({pct}%)<br />
                <strong>Modified (of those present):</strong> {modified.length}
                {present.length > 0 ? ` (${(modified.length / present.length * 100).toFixed(0)}%)` : ''}
              </div>
            );
          })()}
          <ScoreChip value={scores.understorey} />
        </div>
      </div>

      {/* Recruitment */}
      <div className="card">
        <div className="card-header">5. Recruitment (max 10)</div>
        <div className="card-body">
          <div className="section-heading">Woody Species Diversity</div>
          <RadioGroup
            name="rec_diversity"
            value={recruitment_diversity}
            onChange={v => update('recruitment_diversity', v)}
            options={[
              { value: 'high', label: 'High (> 50% of BM woody species diversity)' },
              { value: 'low', label: 'Low (≤ 50% of BM woody species diversity)' },
            ]}
          />

          <div className="section-heading" style={{ marginTop: 14 }}>Recruitment Cohort Evidence</div>
          <RadioGroup
            name="rec_cohort"
            value={recruitment_cohort}
            onChange={v => update('recruitment_cohort', v)}
            options={[
              { value: 'no_cohort_not_episodic', label: 'No cohort — not episodic EVC' },
              { value: 'no_cohort_episodic_clear', label: 'No cohort — episodic EVC, clear evidence of event' },
              { value: 'no_cohort_episodic_no_clear', label: 'No cohort — episodic EVC, no clear evidence of event' },
              { value: '<30', label: 'Cohort present — < 30% woody spp. with adequate recruitment' },
              { value: '30-70', label: 'Cohort present — 30–70% woody spp. with adequate recruitment' },
              { value: '>=70', label: 'Cohort present — ≥ 70% woody spp. with adequate recruitment' },
            ]}
          />
          <p className="hint" style={{ marginTop: 6 }}>
            A 'cohort' = group of woody plants established in a single episode. Treat multiple eucalypt canopy species as one species. Refer to EVC benchmark for episodic events.
          </p>
          <ScoreChip value={scores.recruitment} />
        </div>
      </div>

      {/* Organic Litter */}
      <div className="card">
        <div className="card-header">6. Organic Litter (max 5)</div>
        <div className="card-body">
          <div className="section-heading">Cover (% of benchmark)</div>
          <RadioGroup
            name="litter_cover"
            value={litter_cover}
            onChange={v => update('litter_cover', v)}
            options={[
              { value: '<10', label: '< 10% of BM cover' },
              { value: '<50/>150', label: '< 50% or > 150% of BM cover' },
              { value: '50-150', label: '≥ 50% or ≤ 150% of BM cover' },
            ]}
          />

          <div className="section-heading" style={{ marginTop: 14 }}>Litter Type</div>
          <RadioGroup
            name="litter_type"
            value={litter_type}
            onChange={v => update('litter_type', v)}
            options={[
              { value: 'native', label: 'Dominated by native organic litter' },
              { value: 'nonnative', label: 'Dominated by non-native organic litter' },
            ]}
          />
          <ScoreChip value={scores.litter} />
        </div>
      </div>

      {/* Logs */}
      <div className="card">
        <div className="card-header">7. Logs (max 5)</div>
        <div className="card-body">
          <div className="section-heading">Large Log Length (% of benchmark)</div>
          <RadioGroup
            name="logs_length"
            value={logs_length}
            onChange={v => update('logs_length', v)}
            options={[
              { value: '<10', label: '< 10% of BM length' },
              { value: '<50', label: '< 50% of BM length' },
              { value: '>=50', label: '≥ 50% of BM length' },
            ]}
          />

          <div className="section-heading" style={{ marginTop: 14 }}>Large Logs Status</div>
          <RadioGroup
            name="logs_largePresent"
            value={state.logs_largeLogsPresent === true ? 'present' : state.logs_largeLogsPresent === false ? 'absent' : ''}
            onChange={v => update('logs_largeLogsPresent', v === 'present')}
            options={[
              { value: 'present', label: 'Present (≥ 25% of BM log length)' },
              { value: 'absent', label: 'Absent (< 25% of BM log length)' },
            ]}
          />
          <p className="hint" style={{ marginTop: 6 }}>
            Large logs = diameter ≥ 50% of benchmark large tree dbh. Enter measurements in the <strong>Field Data</strong> tab to help calculate this.
          </p>
          <ScoreChip value={scores.logs} />
        </div>
      </div>

      {/* Site condition subtotal */}
      <div className="score-box highlight" style={{ marginBottom: 16 }}>
        <span className="score-label" style={{ fontSize: 14 }}>Site Condition Score Total</span>
        <span className="score-value" style={{ fontSize: 28 }}>{scores.siteCondition}</span>
      </div>
    </div>
  );
}
