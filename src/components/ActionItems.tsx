import { useEffect, useState } from 'react';
import { api } from '../api';
import type { Node } from '../api';

export default function ActionItems() {
  const [actionItems, setActionItems] = useState<Node[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = () => {
    setLoading(true);
    api.getNodesByType('ActionItem').then(data => {
      setActionItems(data);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleMarkComplete = async (item: Node) => {
    const updatedProperties = { ...item.properties, status: 'Completed' };
    await api.updateNodeProperties(item.id, updatedProperties);
    loadData();
  };

  return (
    <div style={{ padding: '0 24px' }}>
      <header className="dashboard-header">
        <h1>Action Items</h1>
      </header>

      <div className="widget-card">
        <div className="widget-header">
          <h3>All Action Items</h3>
        </div>
        <div className="widget-content" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {loading && <p>Loading...</p>}
          {!loading && actionItems.length === 0 && <p>No action items found.</p>}
          {actionItems.map(item => (
            <div key={item.id} className="intelligence-item" style={{ border: '1px solid var(--border-color)' }}>
              <div className="item-details">
                <h4 style={{ textDecoration: item.properties.status === 'Completed' ? 'line-through' : 'none' }}>
                  {item.name}
                </h4>
                <p>Status: {item.properties.status}</p>
                {item.properties.dueDate && (
                  <p style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
                    Due: {new Date(item.properties.dueDate).toLocaleDateString()}
                  </p>
                )}
              </div>
              <div className="item-meta">
                <span className={`badge ${item.properties.priority?.toLowerCase() === 'high' ? 'high' : 'medium'}`}>
                  {item.properties.priority} Priority
                </span>
                {item.properties.status !== 'Completed' && (
                  <button 
                    className="btn-secondary" 
                    style={{ marginLeft: 8 }}
                    onClick={() => handleMarkComplete(item)}
                  >
                    Mark Complete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
