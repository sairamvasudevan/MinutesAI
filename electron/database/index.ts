import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import path from 'node:path';
import * as schema from './schema';
import fs from 'node:fs';
import os from 'node:os';

const isDev = process.env.NODE_ENV === 'development';

let userDataPath = '';
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { app } = require('electron');
  if (app && app.getPath) {
    userDataPath = app.getPath('userData');
  }
} catch (e) {}

if (!userDataPath) {
  userDataPath = path.join(os.homedir(), 'AppData', 'Roaming', 'minutesai');
  if (!fs.existsSync(userDataPath)) {
    fs.mkdirSync(userDataPath, { recursive: true });
  }
}

const dbPath = path.join(userDataPath, 'organization_memory.db');

let sqliteInstance: Database.Database | null = null;
let dbInstance: ReturnType<typeof drizzle> | null = null;

export function getDb() {
  if (!dbInstance) throw new Error('Database not initialized');
  return dbInstance;
}

export function initDatabase() {
  if (dbInstance) return { sqlite: sqliteInstance!, db: dbInstance };

  console.log('Initializing Organization Memory Database at:', dbPath);
  
  const sqlite = new Database(dbPath, {
    verbose: isDev ? console.log : undefined,
  });
  
  // Enable WAL mode for better concurrent performance
  sqlite.pragma('journal_mode = WAL');

  const db = drizzle(sqlite, { schema });
  
  // Setup tables if they don't exist
  // We run raw SQL here for simplicity, although drizzle-kit can generate migrations.
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS nodes (
      id TEXT PRIMARY KEY,
      label TEXT NOT NULL,
      name TEXT NOT NULL,
      properties TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );
    
    CREATE TABLE IF NOT EXISTS edges (
      id TEXT PRIMARY KEY,
      source_id TEXT NOT NULL,
      target_id TEXT NOT NULL,
      type TEXT NOT NULL,
      properties TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (source_id) REFERENCES nodes(id),
      FOREIGN KEY (target_id) REFERENCES nodes(id)
    );
    
    CREATE TABLE IF NOT EXISTS transcripts (
      id TEXT PRIMARY KEY,
      meeting_id TEXT NOT NULL,
      start_time INTEGER NOT NULL,
      end_time INTEGER NOT NULL,
      speaker_id TEXT,
      text TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (meeting_id) REFERENCES nodes(id),
      FOREIGN KEY (speaker_id) REFERENCES nodes(id)
    );
    
    -- Setup FTS5 for Nodes (Knowledge Graph search)
    CREATE VIRTUAL TABLE IF NOT EXISTS nodes_fts USING fts5(id UNINDEXED, name, properties);
  `);
  
  // Triggers to automatically sync FTS5 table
  sqlite.exec(`
    CREATE TRIGGER IF NOT EXISTS nodes_ai AFTER INSERT ON nodes BEGIN
      INSERT INTO nodes_fts(id, name, properties) VALUES (new.id, new.name, new.properties);
    END;
    CREATE TRIGGER IF NOT EXISTS nodes_ad AFTER DELETE ON nodes BEGIN
      INSERT INTO nodes_fts(nodes_fts, id, name, properties) VALUES('delete', old.id, old.name, old.properties);
    END;
    CREATE TRIGGER IF NOT EXISTS nodes_au AFTER UPDATE ON nodes BEGIN
      INSERT INTO nodes_fts(nodes_fts, id, name, properties) VALUES('delete', old.id, old.name, old.properties);
      INSERT INTO nodes_fts(id, name, properties) VALUES (new.id, new.name, new.properties);
    END;
  `);

  sqliteInstance = sqlite;
  dbInstance = db;
  
  return { sqlite, db };
}
