export default function SiteDetails({ state, update }) {
  return (
    <div className="tab-content">
      <div className="card">
        <div className="card-header">Site Information</div>
        <div className="card-body">
          <div className="form-row">
            <div className="form-group">
              <label>Site Name / No.</label>
              <input type="text" value={state.siteName} onChange={e => update('siteName', e.target.value)} placeholder="e.g. Grassy Woodland Site 3" />
            </div>
            <div className="form-group">
              <label>Date</label>
              <input type="date" value={state.date} onChange={e => update('date', e.target.value)} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Location</label>
              <input type="text" value={state.location} onChange={e => update('location', e.target.value)} placeholder="e.g. Dandenong Ranges" />
            </div>
            <div className="form-group">
              <label>Assessor(s)</label>
              <input type="text" value={state.assessors} onChange={e => update('assessors', e.target.value)} placeholder="Name(s)" />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Map Name / No.</label>
              <input type="text" value={state.mapName} onChange={e => update('mapName', e.target.value)} />
            </div>
            <div className="form-group">
              <label>AMG / MGA Coordinates</label>
              <input type="text" value={state.amgMga} onChange={e => update('amgMga', e.target.value)} placeholder="e.g. 55H 394500 5820000" />
            </div>
          </div>

          <div className="form-row thirds">
            <div className="form-group">
              <label>Tenure</label>
              <input type="text" value={state.tenure} onChange={e => update('tenure', e.target.value)} placeholder="e.g. Public, Private" />
            </div>
            <div className="form-group">
              <label>EVC</label>
              <input type="text" value={state.evc} onChange={e => update('evc', e.target.value)} placeholder="e.g. Grassy Dry Forest" />
            </div>
            <div className="form-group">
              <label>Bioregion</label>
              <input type="text" value={state.bioregion} onChange={e => update('bioregion', e.target.value)} placeholder="e.g. Otway Ranges" />
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">Instructions</div>
        <div className="card-body">
          <p className="hint" style={{fontSize: 13, color: 'var(--text)'}}>
            This app implements the Victorian <strong>Habitat Hectare</strong> assessment methodology (v1.3, October 2004).
            Work through each tab in order:
          </p>
          <ol style={{marginTop: 12, paddingLeft: 18, fontSize: 13, lineHeight: 2}}>
            <li><strong>Site Details</strong> — basic site information</li>
            <li><strong>Life Forms</strong> — species list and life form checklist</li>
            <li><strong>Field Data</strong> — cover estimates, weeds, trees, logs</li>
            <li><strong>Site Condition</strong> — select categories, scores auto-calculate</li>
            <li><strong>Landscape</strong> — patch size, neighbourhood, core area</li>
            <li><strong>Summary</strong> — final Habitat Hectare score</li>
          </ol>
          <p className="hint" style={{marginTop: 12}}>
            All data is saved automatically to your device. Use the menu (☰) to save, load, or export assessments.
          </p>
        </div>
      </div>
    </div>
  );
}
