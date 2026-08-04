import { useEffect, useState } from 'react';
import { api } from '../api';
import type { Node } from '../api';

export default function Risks() {
  const [risks, setRisks] = useState<Node[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = () => {
    setLoading(true);
    api.getNodesByType('Risk').then(data => {
      setRisks(data);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div style={{ padding: '0 24px' }}>
      <header className="dashboard-header">
        <h1>Identified Risks</h1>
      </header>

      <div className="widget-card">
        <div className="widget-header">
          <h3>Open Risks</h3>
        </div>
        <div className="widget-content" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {loading && <p>Loading...</p>}
          {!loading && risks.length === 0 && <p>No risks identified in the organization memory.</p>}
          {risks.map(risk => (
            <div key={risk.id} className="intelligence-item" style={{ border: '1px solid var(--border-color)' }}>
              <div className="item-details">
                <h4>{risk.name}</h4>
                <p>Status: {risk.properties.status || 'Active'} • Severity: {risk.properties.severity || 'High'}</p>
                <p style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
                  Recorded: {new Date(risk.createdAt).toLocaleString()}
                </p>
              </div>
              <div className="item-meta">
                <span className="badge high">Risk</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
