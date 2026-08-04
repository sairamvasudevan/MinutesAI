import { useEffect, useState } from 'react';
import { api } from '../api';
import type { Node } from '../api';

export default function Decisions() {
  const [decisions, setDecisions] = useState<Node[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = () => {
    setLoading(true);
    api.getNodesByType('Decision').then(data => {
      setDecisions(data);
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
        <h1>Decisions</h1>
      </header>

      <div className="widget-card">
        <div className="widget-header">
          <h3>Recent Decisions</h3>
        </div>
        <div className="widget-content" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {loading && <p>Loading...</p>}
          {!loading && decisions.length === 0 && <p>No decisions found in the organization memory.</p>}
          {decisions.map(decision => (
            <div key={decision.id} className="intelligence-item" style={{ border: '1px solid var(--border-color)' }}>
              <div className="item-details">
                <h4>{decision.name}</h4>
                <p>Status: {decision.properties.status || 'Finalized'} • Impact: {decision.properties.impact || 'Medium'}</p>
                <p style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
                  Recorded: {new Date(decision.createdAt).toLocaleString()}
                </p>
              </div>
              <div className="item-meta">
                <span className="badge medium">Decision</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
