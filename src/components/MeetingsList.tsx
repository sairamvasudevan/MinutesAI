import { useEffect, useState } from 'react';
import { api } from '../api';
import type { Node } from '../api';
import { useNavigation } from '../App';

export default function MeetingsList() {
  const [meetings, setMeetings] = useState<Node[]>([]);
  const [loading, setLoading] = useState(true);
  const { navigate } = useNavigation();

  const loadData = () => {
    setLoading(true);
    api.getNodesByType('Meeting').then(data => {
      setMeetings(data);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddMeeting = () => {
    navigate('Active Meeting');
  };

  return (
    <div style={{ padding: '0 24px' }}>
      <header className="dashboard-header">
        <h1>Meetings</h1>
        <button className="btn-primary" onClick={handleAddMeeting}>
          + Add Meeting
        </button>
      </header>

      <div className="widget-card">
        <div className="widget-header">
          <h3>Past Meetings</h3>
        </div>
        <div className="widget-content" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {loading && <p>Loading...</p>}
          {!loading && meetings.length === 0 && <p>No meetings found.</p>}
          {meetings.map(meeting => (
            <div key={meeting.id} className="intelligence-item" style={{ border: '1px solid var(--border-color)' }}>
              <div className="item-details">
                <h4>{meeting.name}</h4>
                <p>Status: {meeting.properties.status} • Duration: {meeting.properties.duration} mins</p>
                <p style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
                  {new Date(meeting.createdAt).toLocaleString()}
                </p>
              </div>
              <button 
                className="btn-secondary" 
                onClick={() => navigate('Meeting Details', { meetingId: meeting.id, meetingName: meeting.name })}
              >
                View Transcript
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
