import express from 'express';
import cors from 'cors';
import { 
  getDashboardStats, 
  getNodesByType, 
  searchMemory, 
  getRecentDecisions, 
  getPendingActionItems,
  updateNodeProperties,
  simulateNewMeeting,
  saveRealMeeting,
  getMeetingTranscripts,
  getEdgesForNode,
  getNodeById,
  addVisitorToMeeting,
  getVisitorsForMeeting
} from '../electron/database/queries';
import { initDatabase } from '../electron/database/index';
import { seedDatabase } from '../electron/database/seed';

// Initialize and seed the SQLite database
initDatabase();
seedDatabase();

const app = express();

// Allow Cross-Origin Requests from our Vite frontend (localhost:5173 / localhost:5174)
app.use(cors());
app.use(express.json());

// Main API endpoint router
app.post('/api/:channel', async (req, res) => {
  const channel = req.params.channel;
  const args = req.body.args || [];
  
  try {
    let result;
    switch (channel) {
      case 'getDashboardStats': result = await getDashboardStats(); break;
      case 'getNodesByType': result = await getNodesByType(args[0]); break;
      case 'getNodeById': result = await getNodeById(args[0]); break;
      case 'searchMemory': result = await searchMemory(args[0]); break;
      case 'getRecentDecisions': result = await getRecentDecisions(); break;
      case 'getPendingActionItems': result = await getPendingActionItems(); break;
      case 'updateNodeProperties': result = await updateNodeProperties(args[0], args[1]); break;
      case 'simulateNewMeeting': result = await simulateNewMeeting(); break;
      case 'saveRealMeeting': result = await saveRealMeeting(args[0]); break;
      case 'getMeetingTranscripts': result = await getMeetingTranscripts(args[0]); break;
      case 'getEdgesForNode': result = await getEdgesForNode(args[0]); break;
      case 'addVisitorToMeeting': result = await addVisitorToMeeting(args[0], args[1], args[2]); break;
      case 'getVisitorsForMeeting': result = await getVisitorsForMeeting(args[0]); break;
      default: return res.status(404).json({ error: `Unknown channel: ${channel}` });
    }
    res.json(result);
  } catch (error) {
    console.error(`API Error on ${channel}:`, error);
    res.status(500).json({ error: String(error) });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`\n======================================================`);
  console.log(`🚀 MinutesAI Backend Server running on http://localhost:${PORT}`);
  console.log(`======================================================\n`);
});
