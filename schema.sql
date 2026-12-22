PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS players (
 id TEXT PRIMARY KEY,
 username TEXT NOT NULL UNIQUE,
 display_name TEXT NOT NULL,
 password_hash TEXT,
 password_salt TEXT,
 bio TEXT NOT NULL DEFAULT '',
 is_guest INTEGER NOT NULL DEFAULT 0,
 device_hash TEXT UNIQUE,
 created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
 token_hash TEXT PRIMARY KEY,
 player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
 expires_at TEXT NOT NULL,
 created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires_at);
CREATE INDEX IF NOT EXISTS sessions_player ON sessions(player_id);
CREATE TABLE IF NOT EXISTS rooms (
 id TEXT PRIMARY KEY, name TEXT NOT NULL, description TEXT NOT NULL DEFAULT '',
 owner_id TEXT NOT NULL REFERENCES players(id), created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS friends (
 sender_id TEXT NOT NULL REFERENCES players(id),
 receiver_id TEXT NOT NULL REFERENCES players(id),
 status TEXT NOT NULL CHECK(status IN ('pending','accepted')),
 created_at TEXT NOT NULL,
 PRIMARY KEY(sender_id,receiver_id)
);
CREATE TABLE IF NOT EXISTS polls (
 id TEXT PRIMARY KEY, question TEXT NOT NULL, options_json TEXT NOT NULL,
 active INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS votes (
 poll_id TEXT NOT NULL REFERENCES polls(id), player_id TEXT NOT NULL REFERENCES players(id),
 option_index INTEGER NOT NULL, created_at TEXT NOT NULL, PRIMARY KEY(poll_id,player_id)
);
CREATE TABLE IF NOT EXISTS device_connections (
 device_hash TEXT PRIMARY KEY, player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
 last_seen TEXT NOT NULL, connection_count INTEGER NOT NULL DEFAULT 1
);
INSERT OR IGNORE INTO polls(id,question,options_json,active,created_at)
VALUES('welcome-poll','What should we build next?','["More rooms","Clubs and events","Avatar items","Mini-games"]',1,'2026-01-01T00:00:00.000Z');
