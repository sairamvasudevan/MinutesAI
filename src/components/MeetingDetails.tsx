import { useEffect, useState } from 'react';
import { api } from '../api';
import { useNavigation } from '../App';

export default function MeetingDetails() {
  const { params, navigate } = useNavigation();
  const [transcripts, setTranscripts] = useState<any[]>([]);
  const [meetingNode, setMeetingNode] = useState<any>(null);
  const [visitors, setVisitors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form state for adding a visitor
  const [newVisitorName, setNewVisitorName] = useState('');
  const [newVisitorDept, setNewVisitorDept] = useState('');

  const loadData = () => {
    if (!params?.meetingId) return;
    setLoading(true);
    Promise.all([
      api.getMeetingTranscripts(params.meetingId),
      api.getNodeById(params.meetingId),
      api.getVisitorsForMeeting(params.meetingId)
    ]).then(([transcriptsData, nodeData, visitorsData]) => {
      setTranscripts(transcriptsData);
      setMeetingNode(nodeData);
      setVisitors(visitorsData);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  };

  useEffect(() => {
    loadData();
  }, [params?.meetingId]);

  const handleAddVisitor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVisitorName || !newVisitorDept || !params?.meetingId) return;
    
    await api.addVisitorToMeeting(params.meetingId, newVisitorName, newVisitorDept);
    setNewVisitorName('');
    setNewVisitorDept('');
    loadData(); // Refresh the list
  };

  if (!params?.meetingId) {
    return (
      <div style={{ padding: '0 24px' }}>
        <h2>No meeting selected</h2>
        <button className="btn-secondary" onClick={() => navigate('Meetings')}>Back to Meetings</button>
      </div>
    );
  }

  const summary = meetingNode?.properties?.summary;

  return (
    <div style={{ padding: '0 24px' }} className="meeting-details-page">
      <header className="dashboard-header" style={{ display: 'flex', gap: 16, alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          <button className="btn-secondary hide-on-print" onClick={() => navigate('Meetings')}>
            ← Back
          </button>
          <h1 style={{ margin: 0 }}>{params.meetingName || meetingNode?.name || 'Meeting Details'}</h1>
        </div>
        <button className="btn-primary hide-on-print" onClick={() => window.print()}>
          🖨️ Print Minutes
        </button>
      </header>

      {summary && (
        <div className="widget-card" style={{ marginBottom: 24, backgroundColor: 'var(--brand-primary-light)', borderLeft: '4px solid var(--brand-primary)' }}>
          <div className="widget-header">
            <h3>📝 Minutes of the Meeting (Crisp Summary)</h3>
          </div>
          <div className="widget-content">
            <p style={{ color: 'var(--text-primary)', lineHeight: 1.6, margin: 0, fontSize: 15 }}>
              {summary}
            </p>
          </div>
        </div>
      )}

      {/* VISITOR LOG SECTION */}
      <div className="widget-card" style={{ marginBottom: 24 }}>
        <div className="widget-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3>👥 Meeting Visitors / Attendees</h3>
        </div>
        <div className="widget-content">
          
          <form onSubmit={handleAddVisitor} className="hide-on-print" style={{ display: 'flex', gap: 12, marginBottom: 24, alignItems: 'center' }}>
            <input 
              type="text" 
              placeholder="Visitor Name" 
              value={newVisitorName} 
              onChange={e => setNewVisitorName(e.target.value)} 
              style={{ padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 6, flex: 1 }}
            />
            <input 
              type="text" 
              placeholder="Department" 
              value={newVisitorDept} 
              onChange={e => setNewVisitorDept(e.target.value)} 
              style={{ padding: '8px 12px', border: '1px solid var(--border-color)', borderRadius: 6, flex: 1 }}
            />
            <button type="submit" className="btn-primary" style={{ padding: '8px 16px' }}>
              Add Visitor
            </button>
          </form>

          {visitors.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)' }} className="hide-on-print">No visitors recorded for this meeting.</p>
          ) : (
            <table className="visitors-table" style={{ width: '100%', borderCollapse: 'collapse', marginTop: 8 }}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'left', padding: '12px', borderBottom: '2px solid var(--border-color)' }}>Name</th>
                  <th style={{ textAlign: 'left', padding: '12px', borderBottom: '2px solid var(--border-color)' }}>Department</th>
                  <th style={{ textAlign: 'left', padding: '12px', borderBottom: '2px solid var(--border-color)', width: '250px' }}>Signature</th>
                </tr>
              </thead>
              <tbody>
                {visitors.map(v => (
                  <tr key={v.id}>
                    <td style={{ padding: '16px 12px', borderBottom: '1px solid var(--border-color)' }}>{v.name}</td>
                    <td style={{ padding: '16px 12px', borderBottom: '1px solid var(--border-color)' }}>{v.properties?.department || '-'}</td>
                    <td style={{ padding: '16px 12px', borderBottom: '1px solid var(--border-color)' }}></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="widget-card">
        <div className="widget-header">
          <h3>Transcript Log</h3>
        </div>
        <div className="widget-content" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {loading && <p>Loading transcript...</p>}
          {!loading && transcripts.length === 0 && <p>No transcript found for this meeting.</p>}
          {transcripts.map(t => (
            <div key={t.id} style={{ display: 'flex', gap: 12, paddingBottom: 12, borderBottom: '1px solid var(--border-color)' }}>
              <div style={{ width: 60, fontSize: 12, color: 'var(--text-secondary)' }}>
                {new Date(t.startTime).toISOString().substr(14, 5)}
              </div>
              <div style={{ flex: 1 }}>
                <span style={{ fontWeight: 600, fontSize: 13, display: 'block', marginBottom: 4 }}>
                  Speaker {t.speakerId?.substring(0,6) || 'Unknown'}
                </span>
                <p style={{ margin: 0, color: 'var(--text-primary)', lineHeight: 1.5 }}>
                  {t.text}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
