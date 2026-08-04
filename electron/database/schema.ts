import { sqliteTable, text, integer, uniqueIndex } from 'drizzle-orm/sqlite-core';

// Knowledge Graph Nodes (Entities)
export const nodes = sqliteTable('nodes', {
  id: text('id').primaryKey(), // UUID
  label: text('label').notNull(), // e.g., 'Meeting', 'Project', 'Person', 'Decision', 'ActionItem', 'Risk'
  name: text('name').notNull(), // Human-readable name for search/display
  properties: text('properties', { mode: 'json' }).notNull(), // JSON payload specific to the entity
  createdAt: integer('created_at').notNull(), // Unix timestamp
  updatedAt: integer('updated_at').notNull(), // Unix timestamp
});

// Knowledge Graph Edges (Relationships)
export const edges = sqliteTable('edges', {
  id: text('id').primaryKey(), // UUID
  sourceId: text('source_id').notNull().references(() => nodes.id),
  targetId: text('target_id').notNull().references(() => nodes.id),
  type: text('type').notNull(), // e.g., 'APPROVED', 'ASSIGNED_TO', 'DISCUSSED_IN', 'IDENTIFIED_IN'
  properties: text('properties', { mode: 'json' }).notNull(), // Edge metadata (e.g., confidence score)
  createdAt: integer('created_at').notNull(),
});

// Full-Text Search (FTS5) Virtual Table for Nodes
// We will create this via raw SQL since Drizzle doesn't natively support FTS5 creation yet, 
// but we can define the typescript type if needed.
// CREATE VIRTUAL TABLE nodes_fts USING fts5(id UNINDEXED, name, properties);

// Raw Transcript Logs (Ingestion layer, not graph)
export const transcripts = sqliteTable('transcripts', {
  id: text('id').primaryKey(),
  meetingId: text('meeting_id').notNull().references(() => nodes.id),
  startTime: integer('start_time').notNull(), // milliseconds
  endTime: integer('end_time').notNull(), // milliseconds
  speakerId: text('speaker_id').references(() => nodes.id),
  text: text('text').notNull(),
  createdAt: integer('created_at').notNull(),
});
