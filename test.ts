import { initDatabase } from './electron/database/index';
import { simulateNewMeeting } from './electron/database/queries';

async function runTest() {
  console.log("Initializing DB...");
  initDatabase();
  console.log("DB initialized. Calling simulateNewMeeting...");
  try {
    const meetingId = await simulateNewMeeting();
    console.log("SUCCESS! Meeting created with ID:", meetingId);
  } catch (err) {
    console.error("ERROR during simulateNewMeeting:");
    console.error(err);
  }
}

runTest();
