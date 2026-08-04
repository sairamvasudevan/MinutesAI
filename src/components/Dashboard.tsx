import { useEffect, useState } from 'react';
import { api } from '../api';
import type { DashboardStats, Node } from '../api';
import { useNavigation } from '../App';

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [actionItems, setActionItems] = useState<Node[]>([]);
  const [decisions, setDecisions] = useState<Node[]>([]);
  const { navigate } = useNavigation();

  const loadData = async () => {
    try {
      const [st, items, decs] = await Promise.all([
        api.getDashboardStats(),
        api.getPendingActionItems(),
        api.getRecentDecisions()
      ]);
      setStats(st);
      setActionItems(items);
      setDecisions(decs);
    } catch (err) {
      console.error("Failed to load dashboard data", err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStartMeeting = () => {
    navigate('Active Meeting');
  };

  return (
    <div style={{ padding: '0 24px' }}>
      <header className="dashboard-header">
        <h1>Executive Dashboard</h1>
        <button className="btn-primary" onClick={handleStartMeeting}>
          + Start Meeting
        </button>
      </header>

      <div className="dashboard-grid">
        
        {/* Pending Action Items */}
        <div className="widget-card span-2">
          <div className="widget-header">
            <h3>Pending Action Items</h3>
            <span 
              style={{color: 'var(--text-tertiary)', fontSize: 12, cursor: 'pointer'}}
              onClick={() => navigate('Action Items')}
            >
              View All
            </span>
          </div>
          <div className="widget-content">
            {actionItems.length === 0 ? <p style={{color: 'var(--text-secondary)'}}>No action items pending.</p> : null}
            {actionItems.map(item => (
              <div className="intelligence-item" key={item.id}>
                <div className="item-details">
                  <h4>{item.name}</h4>
                  <p>Status: {item.properties.status}</p>
                </div>
                <div className="item-meta">
                  <span className={`badge ${item.properties.priority?.toLowerCase() === 'high' ? 'high' : 'medium'}`}>
                    {item.properties.priority} Priority
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Decisions */}
        <div className="widget-card">
          <div className="widget-header">
            <h3>Recent Decisions</h3>
          </div>
          <div className="widget-content">
            {decisions.length === 0 ? <p style={{color: 'var(--text-secondary)'}}>No recent decisions.</p> : null}
            {decisions.map(dec => (
              <div className="intelligence-item" style={{flexDirection: 'column', alignItems: 'flex-start', gap: 8}} key={dec.id}>
                <div className="item-details">
                  <h4>{dec.name}</h4>
                  {dec.properties.budget && <p>Budget: {dec.properties.budget}</p>}
                </div>
                <span className={`badge ${dec.properties.status === 'Approved' ? 'low' : 'medium'}`}>
                  {dec.properties.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Organization Activity */}
        <div className="widget-card">
          <div className="widget-header">
            <h3>Organization Activity</h3>
          </div>
          <div className="widget-content">
            <div style={{display: 'flex', flexDirection: 'column', gap: 16}}>
              <div style={{display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: 8}}>
                <span style={{fontSize: 13, color: 'var(--text-secondary)'}}>Active Risks</span>
                <span style={{fontSize: 13, fontWeight: 500, color: '#ef4444'}}>{stats?.risks || 0} Critical</span>
              </div>
              <div style={{display: 'flex', justifyContent: 'space-between'}}>
                <span style={{fontSize: 13, color: 'var(--text-secondary)'}}>Meetings Recorded</span>
                <span style={{fontSize: 13, fontWeight: 500}}>{stats?.meetings || 0}</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
