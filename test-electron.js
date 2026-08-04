const { app } = require('electron');
const path = require('node:path');

// Mock VITE_PUBLIC and DIST so main.js/database doesn't crash if it expects it
process.env.DIST = path.join(__dirname, 'dist');
process.env.VITE_PUBLIC = path.join(__dirname, 'public');

app.whenReady().then(async () => {
  try {
    // 1. Init DB
    const { initDatabase } = require('./dist-electron/database/index.js');
    initDatabase();
    
    // 2. Test Queries
    const { simulateNewMeeting, getDashboardStats } = require('./dist-electron/database/queries.js');
    
    console.log("--- BEFORE START MEETING ---");
    console.log(await getDashboardStats());
    
    console.log("\n--- SIMULATING 'START MEETING' CLICK ---");
    const meetingId = await simulateNewMeeting();
    console.log("Meeting Created:", meetingId);
    
    console.log("\n--- AFTER START MEETING ---");
    console.log(await getDashboardStats());
    
    console.log("\n✅ BACKEND WORKFLOW TEST PASSED!");
    app.quit();
  } catch (err) {
    console.error("\n❌ ERROR IN WORKFLOW TEST:", err);
    app.exit(1);
  }
});
