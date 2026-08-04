export default function Settings() {
  return (
    <div style={{ padding: '0 24px' }}>
      <header className="dashboard-header">
        <h1>Settings</h1>
      </header>

      <div className="dashboard-grid">
        <div className="widget-card span-2">
          <div className="widget-header">
            <h3>Application Preferences</h3>
          </div>
          <div className="widget-content">
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', marginBottom: 8, color: 'var(--text-secondary)' }}>Organization Database Location</label>
              <input 
                type="text" 
                readOnly 
                value="C:\Users\Admin\AppData\Roaming\minutesai\organization_memory.db" 
                style={{ 
                  width: '100%', 
                  padding: '12px', 
                  borderRadius: 8, 
                  border: '1px solid var(--border-color)',
                  backgroundColor: 'var(--bg-tertiary)',
                  color: 'var(--text-primary)',
                  boxSizing: 'border-box'
                }} 
              />
              <p style={{ fontSize: 12, color: 'var(--text-tertiary)', marginTop: 8 }}>
                The local SQLite knowledge graph storing all your meeting transcripts and intelligence.
              </p>
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', marginBottom: 8, color: 'var(--text-secondary)' }}>Appearance</label>
              <select 
                style={{ 
                  width: '100%', 
                  padding: '12px', 
                  borderRadius: 8, 
                  border: '1px solid var(--border-color)',
                  backgroundColor: 'var(--bg-tertiary)',
                  color: 'var(--text-primary)',
                  boxSizing: 'border-box'
                }}
              >
                <option>Dark Mode (Default)</option>
                <option>Light Mode (Coming Soon)</option>
              </select>
            </div>

            <div style={{ marginTop: 32 }}>
              <button className="btn-primary" onClick={() => alert('Settings saved successfully!')}>
                Save Preferences
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
