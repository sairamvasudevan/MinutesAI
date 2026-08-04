import { getDb } from './index';
import { nodes, edges, transcripts } from './schema';
import { sql } from 'drizzle-orm';
import crypto from 'node:crypto';

function uuid() {
  return crypto.randomUUID();
}

export function seedDatabase() {
  const db = getDb();
  
  // Check if we already have nodes
  const existingNodes = db.select({ count: sql<number>`count(*)` }).from(nodes).get();
  if (existingNodes && existingNodes.count > 0) {
    console.log('Database already seeded, skipping...');
    return;
  }

  console.log('Seeding mock database...');
  
  const now = Date.now();

  const meetingId = uuid();
  const meetingId2 = uuid();
  
  const person1Id = uuid();
  const person2Id = uuid();
  const person3Id = uuid();
  
  const action1Id = uuid();
  const action2Id = uuid();
  
  const decision1Id = uuid();
  const decision2Id = uuid();
  
  const risk1Id = uuid();

  // Nodes
  db.insert(nodes).values([
    {
      id: meetingId,
      label: 'Meeting',
      name: 'Product Strategy Sync',
      properties: { type: 'weekly', duration: 60, status: 'completed' },
      createdAt: now - 86400000 * 2,
      updatedAt: now - 86400000 * 2,
    },
    {
      id: meetingId2,
      label: 'Meeting',
      name: 'Q2 Board Meeting',
      properties: { type: 'quarterly', duration: 120, status: 'completed' },
      createdAt: now - 86400000 * 5,
      updatedAt: now - 86400000 * 5,
    },
    {
      id: person1Id,
      label: 'Person',
      name: 'Sarah Jenkins',
      properties: { role: 'Finance', department: 'Finance' },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: person2Id,
      label: 'Person',
      name: 'Michael Chen',
      properties: { role: 'IT Security', department: 'IT' },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: person3Id,
      label: 'Person',
      name: 'Alex Rodriguez',
      properties: { role: 'Product Manager', department: 'Product' },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: action1Id,
      label: 'ActionItem',
      name: 'Finalize Q3 Budget Allocation',
      properties: { priority: 'High', status: 'Pending', dueDate: now + 86400000 },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: action2Id,
      label: 'ActionItem',
      name: 'Review Vendor Security Compliance',
      properties: { priority: 'Medium', status: 'Pending', dueDate: now + 86400000 * 3 },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: decision1Id,
      label: 'Decision',
      name: 'Project Alpha Approved',
      properties: { budget: '$1.2M', status: 'Approved' },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: decision2Id,
      label: 'Decision',
      name: 'Hiring Freeze Lifted for Engineering',
      properties: { status: 'Requires Follow-up' },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: risk1Id,
      label: 'Risk',
      name: 'Cybersecurity Audit Delay',
      properties: { severity: 'Critical', status: 'Active' },
      createdAt: now,
      updatedAt: now,
    }
  ]).run();

  // Edges
  db.insert(edges).values([
    {
      id: uuid(),
      sourceId: action1Id,
      targetId: person1Id,
      type: 'ASSIGNED_TO',
      properties: {},
      createdAt: now,
    },
    {
      id: uuid(),
      sourceId: action1Id,
      targetId: meetingId,
      type: 'IDENTIFIED_IN',
      properties: {},
      createdAt: now,
    },
    {
      id: uuid(),
      sourceId: action2Id,
      targetId: person2Id,
      type: 'ASSIGNED_TO',
      properties: {},
      createdAt: now,
    },
    {
      id: uuid(),
      sourceId: action2Id,
      targetId: meetingId2,
      type: 'IDENTIFIED_IN',
      properties: {},
      createdAt: now,
    },
    {
      id: uuid(),
      sourceId: decision1Id,
      targetId: meetingId,
      type: 'DISCUSSED_IN',
      properties: {},
      createdAt: now,
    },
    {
      id: uuid(),
      sourceId: decision2Id,
      targetId: meetingId2,
      type: 'DISCUSSED_IN',
      properties: {},
      createdAt: now,
    }
  ]).run();

  // Transcripts
  db.insert(transcripts).values([
    {
      id: uuid(),
      meetingId: meetingId,
      startTime: 0,
      endTime: 5000,
      speakerId: person3Id,
      text: "Alright, let's talk about Project Alpha.",
      createdAt: now,
    },
    {
      id: uuid(),
      meetingId: meetingId,
      startTime: 5000,
      endTime: 10000,
      speakerId: person1Id,
      text: "The budget looks good, we can approve $1.2M.",
      createdAt: now,
    },
    {
      id: uuid(),
      meetingId: meetingId,
      startTime: 10000,
      endTime: 15000,
      speakerId: person3Id,
      text: "Great. Sarah, can you finalize the Q3 budget allocation by tomorrow?",
      createdAt: now,
    },
    {
      id: uuid(),
      meetingId: meetingId,
      startTime: 15000,
      endTime: 18000,
      speakerId: person1Id,
      text: "Will do.",
      createdAt: now,
    }
  ]).run();

  console.log('Seeding complete.');
}
