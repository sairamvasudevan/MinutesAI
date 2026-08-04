export interface Node {
  id: string;
  label: string;
  name: string;
  properties: any;
  createdAt: number;
  updatedAt: number;
}

export interface DashboardStats {
  meetings: number;
  actionItems: number;
  risks: number;
}

// Simple helper to invoke the backend Express API instead of Electron IPC
const invoke = async (channel: string, ...args: any[]): Promise<any> => {
  try {
    const res = await fetch(`http://localhost:3000/api/${channel}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ args }),
    });
    
    if (!res.ok) {
      throw new Error(`HTTP Error: ${res.status}`);
    }
    
    return await res.json();
  } catch (error) {
    console.error(`Failed to invoke API channel '${channel}':`, error);
    
    // Fallbacks to prevent full UI crash if the backend server isn't running
    if (channel === 'getDashboardStats') return { meetings: 0, actionItems: 0, risks: 0 };
    if (channel === 'searchMemory') return [];
    if (channel === 'getMeetingTranscripts') return [];
    return [];
  }
};

export const api = {
  getDashboardStats: (): Promise<DashboardStats> => 
    invoke('getDashboardStats'),
  
  getNodesByType: (type: string): Promise<Node[]> => 
    invoke('getNodesByType', type),
    
  searchMemory: (query: string): Promise<Node[]> => 
    invoke('searchMemory', query),
    
  getRecentDecisions: (): Promise<Node[]> => 
    invoke('getRecentDecisions'),
    
  getPendingActionItems: (): Promise<Node[]> => 
    invoke('getPendingActionItems'),

  updateNodeProperties: (id: string, properties: any): Promise<any> =>
    invoke('updateNodeProperties', id, properties),

  simulateNewMeeting: (): Promise<string> =>
    invoke('simulateNewMeeting'),
    
  saveRealMeeting: (transcript: string): Promise<string> =>
    invoke('saveRealMeeting', transcript),

  getMeetingTranscripts: (meetingId: string): Promise<any[]> =>
    invoke('getMeetingTranscripts', meetingId),

  getNodeById: (id: string): Promise<any> =>
    invoke('getNodeById', id),

  getEdgesForNode: (nodeId: string): Promise<any[]> =>
    invoke('getEdgesForNode', nodeId),

  addVisitorToMeeting: (meetingId: string, name: string, department: string): Promise<string> =>
    invoke('addVisitorToMeeting', meetingId, name, department),

  getVisitorsForMeeting: (meetingId: string): Promise<any[]> =>
    invoke('getVisitorsForMeeting', meetingId),
};
