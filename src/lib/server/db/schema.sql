CREATE TABLE IF NOT EXISTS exercises (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	name TEXT NOT NULL,
	day_type TEXT CHECK (day_type IN ('A', 'B', 'C') OR day_type IS NULL),
	order_index INTEGER NOT NULL DEFAULT 0,
	sets INTEGER NOT NULL DEFAULT 3,
	rep_min INTEGER NOT NULL DEFAULT 8,
	rep_max INTEGER NOT NULL DEFAULT 12,
	rep_unit TEXT NOT NULL DEFAULT 'reps' CHECK (rep_unit IN ('reps', 'sec')),
	form_cue TEXT,
	notes TEXT
);

CREATE TABLE IF NOT EXISTS sessions (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	performed_at TEXT NOT NULL,
	day_type TEXT NOT NULL CHECK (day_type IN ('A', 'B', 'C')),
	notes TEXT
);

CREATE TABLE IF NOT EXISTS logged_sets (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	session_id INTEGER NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
	exercise_id INTEGER NOT NULL REFERENCES exercises(id),
	set_number INTEGER NOT NULL,
	weight_lbs REAL NOT NULL,
	reps INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS body_weight (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	logged_at TEXT NOT NULL,
	weight_lbs REAL NOT NULL,
	note TEXT
);

CREATE INDEX IF NOT EXISTS idx_logged_sets_session ON logged_sets(session_id);
CREATE INDEX IF NOT EXISTS idx_logged_sets_exercise ON logged_sets(exercise_id);
CREATE INDEX IF NOT EXISTS idx_sessions_performed_at ON sessions(performed_at);
CREATE INDEX IF NOT EXISTS idx_body_weight_logged_at ON body_weight(logged_at);
