import { eq, desc, count, sql } from 'drizzle-orm';
import { getDb } from './index';
import { nodes, edges, transcripts } from './schema';

export async function getDashboardStats() {
  const db = getDb();
  
  const meetingsCount = db.select({ count: count() }).from(nodes).where(eq(nodes.label, 'Meeting')).get()?.count || 0;
  const actionItemsCount = db.select({ count: count() }).from(nodes).where(eq(nodes.label, 'ActionItem')).get()?.count || 0;
  const risksCount = db.select({ count: count() }).from(nodes).where(eq(nodes.label, 'Risk')).get()?.count || 0;

  return {
    meetings: meetingsCount,
    actionItems: actionItemsCount,
    risks: risksCount
  };
}

export async function getNodesByType(type: string) {
  const db = getDb();
  return db.select().from(nodes).where(eq(nodes.label, type)).orderBy(desc(nodes.createdAt)).all();
}

export async function getNodeById(id: string) {
  const db = getDb();
  return db.select().from(nodes).where(eq(nodes.id, id)).get();
}

export async function searchMemory(query: string) {
  const db = getDb();
  // Using FTS5 virtual table
  const results = db.run(sql`SELECT * FROM nodes_fts WHERE nodes_fts MATCH ${query} ORDER BY rank LIMIT 20`);
  // Note: better-sqlite3 with Drizzle run() returns { changes, lastInsertRowid }, not the rows.
  // We need to use raw sqlite instance for this or drizzle sql`` query correctly.
  
  // Actually, drizzle `.all()` can be used with `sql`
  const ftsResults = db.all(sql`SELECT * FROM nodes_fts WHERE nodes_fts MATCH ${query} ORDER BY rank LIMIT 20`);
  return ftsResults;
}

export async function getRecentDecisions() {
  const db = getDb();
  return db.select().from(nodes).where(eq(nodes.label, 'Decision')).orderBy(desc(nodes.createdAt)).limit(5).all();
}

export async function getPendingActionItems() {
  const db = getDb();
  // Assuming properties contains status
  return db.select().from(nodes).where(eq(nodes.label, 'ActionItem')).orderBy(desc(nodes.createdAt)).limit(5).all();
}

export async function updateNodeProperties(id: string, properties: any) {
  const db = getDb();
  return db.update(nodes).set({ properties, updatedAt: Date.now() }).where(eq(nodes.id, id)).run();
}

export async function getMeetingTranscripts(meetingId: string) {
  const db = getDb();
  return db.select().from(transcripts).where(eq(transcripts.meetingId, meetingId)).orderBy(transcripts.startTime).all();
}

export async function getEdgesForNode(nodeId: string) {
  const db = getDb();
  return db.select().from(edges).where(sql`${edges.sourceId} = ${nodeId} OR ${edges.targetId} = ${nodeId}`).all();
}

import crypto from 'node:crypto';

export async function simulateNewMeeting() {
  const db = getDb();
  const now = Date.now();
  const meetingId = crypto.randomUUID();
  const personId = crypto.randomUUID();
  const actionId = crypto.randomUUID();

  // Insert mock meeting
  db.insert(nodes).values([
    {
      id: meetingId,
      label: 'Meeting',
      name: `Simulated Sync ${new Date().toLocaleTimeString()}`,
      properties: { type: 'ad-hoc', duration: 30, status: 'completed' },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: personId,
      label: 'Person',
      name: 'Simulated User',
      properties: { role: 'Tester' },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: actionId,
      label: 'ActionItem',
      name: `Simulated Action from ${new Date().toLocaleTimeString()}`,
      properties: { priority: 'High', status: 'Pending', dueDate: now + 86400000 },
      createdAt: now,
      updatedAt: now,
    }
  ]).run();

  // Insert edges
  db.insert(edges).values([
    {
      id: crypto.randomUUID(),
      sourceId: actionId,
      targetId: meetingId,
      type: 'IDENTIFIED_IN',
      properties: {},
      createdAt: now,
    },
    {
      id: crypto.randomUUID(),
      sourceId: actionId,
      targetId: personId,
      type: 'ASSIGNED_TO',
      properties: {},
      createdAt: now,
    }
  ]).run();

  // Insert transcripts
  db.insert(transcripts).values([
    {
      id: crypto.randomUUID(),
      meetingId: meetingId,
      startTime: 0,
      endTime: 5000,
      speakerId: personId,
      text: "This is a simulated transcript line.",
      createdAt: now,
    },
    {
      id: crypto.randomUUID(),
      meetingId: meetingId,
      startTime: 5000,
      endTime: 10000,
      speakerId: personId,
      text: "And another one to show the flow.",
      createdAt: now,
    }
  ]).run();

  return meetingId;
}

import { generateSummary } from '../../server/summarizer';

export async function saveRealMeeting(transcriptText: string) {
  const db = getDb();
  const now = Date.now();
  const meetingId = crypto.randomUUID();
  const personId = crypto.randomUUID();

  // Generate crisp Meeting Minutes summary
  const summary = generateSummary(transcriptText, 3);

  // Insert Meeting
  db.insert(nodes).values([
    {
      id: meetingId,
      label: 'Meeting',
      name: `Live Sync ${new Date().toLocaleTimeString()}`,
      properties: { type: 'ad-hoc', status: 'completed', summary },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: personId,
      label: 'Person',
      name: 'You (Speaker)',
      properties: { role: 'Host' },
      createdAt: now,
      updatedAt: now,
    }
  ]).run();

  // Insert transcript chunk
  db.insert(transcripts).values([{
    id: crypto.randomUUID(),
    meetingId: meetingId,
    startTime: 0,
    endTime: transcriptText.length * 100, // rough estimate
    speakerId: personId,
    text: transcriptText,
    createdAt: now,
  }]).run();

  // Simple local NLP Analysis for Action Items and Decisions
  const sentences = transcriptText.split(/(?<=[.!?])\s+/);
  
  for (const sentence of sentences) {
    const lower = sentence.toLowerCase();
    
    // Check for Action Items
    if (lower.includes('i will') || lower.includes('we need to') || lower.includes('action item')) {
      const actionId = crypto.randomUUID();
      db.insert(nodes).values([{
        id: actionId,
        label: 'ActionItem',
        name: sentence.substring(0, 60) + (sentence.length > 60 ? '...' : ''),
        properties: { priority: 'High', status: 'Pending', dueDate: now + 86400000, fullText: sentence },
        createdAt: now,
        updatedAt: now,
      }]).run();
      db.insert(edges).values([{
        id: crypto.randomUUID(),
        sourceId: actionId,
        targetId: meetingId,
        type: 'IDENTIFIED_IN',
        properties: {},
        createdAt: now,
      }]).run();
    }
    
    // Check for Decisions
    if (lower.includes('decided to') || lower.includes('decision') || lower.includes('we will go with')) {
      const decisionId = crypto.randomUUID();
      db.insert(nodes).values([{
        id: decisionId,
        label: 'Decision',
        name: sentence.substring(0, 60) + (sentence.length > 60 ? '...' : ''),
        properties: { status: 'Finalized', fullText: sentence },
        createdAt: now,
        updatedAt: now,
      }]).run();
      db.insert(edges).values([{
        id: crypto.randomUUID(),
        sourceId: decisionId,
        targetId: meetingId,
        type: 'MADE_IN',
        properties: {},
        createdAt: now,
      }]).run();
    }
    
    // Check for Risks
    if (lower.includes('risk') || lower.includes('issue') || lower.includes('problem')) {
      const riskId = crypto.randomUUID();
      db.insert(nodes).values([{
        id: riskId,
        label: 'Risk',
        name: sentence.substring(0, 60) + (sentence.length > 60 ? '...' : ''),
        properties: { severity: 'Medium', status: 'Open', fullText: sentence },
        createdAt: now,
        updatedAt: now,
      }]).run();
      db.insert(edges).values([{
        id: crypto.randomUUID(),
        sourceId: riskId,
        targetId: meetingId,
        type: 'IDENTIFIED_IN',
        properties: {},
        createdAt: now,
      }]).run();
    }
  }

  return meetingId;
}

export async function addVisitorToMeeting(meetingId: string, name: string, department: string) {
  const db = getDb();
  const now = Date.now();
  const personId = crypto.randomUUID();

  // Create the visitor node
  db.insert(nodes).values([{
    id: personId,
    label: 'Person',
    name: name,
    properties: { role: 'Visitor', department },
    createdAt: now,
    updatedAt: now,
  }]).run();

  // Link the visitor to the meeting
  db.insert(edges).values([{
    id: crypto.randomUUID(),
    sourceId: personId,
    targetId: meetingId,
    type: 'ATTENDED',
    properties: {},
    createdAt: now,
  }]).run();

  return personId;
}

export async function getVisitorsForMeeting(meetingId: string) {
  const db = getDb();
  // Fetch all Person nodes that have an ATTENDED edge to this meeting
  const result = db.all(sql`
    SELECT nodes.* 
    FROM nodes 
    JOIN edges ON nodes.id = edges.source_id 
    WHERE edges.target_id = ${meetingId} 
      AND edges.type = 'ATTENDED' 
      AND nodes.label = 'Person'
  `);
  
  // Parse the properties JSON since raw SQL doesn't use Drizzle's mapper automatically
  return result.map((row: any) => ({
    ...row,
    properties: typeof row.properties === 'string' ? JSON.parse(row.properties) : row.properties
  }));
}
