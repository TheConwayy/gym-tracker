import type { Client } from '@libsql/client';

const DEFAULT_LABELS = [
	['A', 'Lower Body + Core'],
	['B', 'Upper Body Push'],
	['C', 'Upper Body Pull']
];

/**
 * Brings a database up to the current schema. Safe to run repeatedly: it only adds tables and
 * columns, and copies the original one-day-per-exercise plan into `plan_exercises` exactly once
 * (when that table is first created), so later plan edits are never overwritten.
 */
export async function migrate(db: Client): Promise<void> {
	const readTables = async () => {
		const { rows } = await db.execute("SELECT name, sql FROM sqlite_master WHERE type = 'table'");
		return new Map(rows.map((r) => [String(r.name), String(r.sql)]));
	};

	const tables = await readTables();
	const exercisesSql = tables.get('exercises');
	if (!exercisesSql) {
		throw new Error('Database is not set up yet. Run `npm run db:setup` first.');
	}

	if (!exercisesSql.includes('demo_url')) {
		try {
			await db.execute('ALTER TABLE exercises ADD COLUMN demo_url TEXT');
		} catch (err) {
			// Another server instance may have added it between our check and the ALTER.
			if (!(await readTables()).get('exercises')?.includes('demo_url')) throw err;
		}
	}

	if (!tables.has('plan_exercises') || !tables.has('plan_days')) {
		await db.batch(
			[
				`CREATE TABLE IF NOT EXISTS plan_days (
					day_type TEXT PRIMARY KEY CHECK (day_type IN ('A', 'B', 'C')),
					label TEXT NOT NULL
				)`,
				`CREATE TABLE IF NOT EXISTS plan_exercises (
					day_type TEXT NOT NULL CHECK (day_type IN ('A', 'B', 'C')),
					exercise_id INTEGER NOT NULL REFERENCES exercises(id) ON DELETE CASCADE,
					order_index INTEGER NOT NULL DEFAULT 0,
					PRIMARY KEY (day_type, exercise_id)
				)`,
				...DEFAULT_LABELS.map((args) => ({
					sql: 'INSERT OR IGNORE INTO plan_days (day_type, label) VALUES (?, ?)',
					args
				})),
				`INSERT OR IGNORE INTO plan_exercises (day_type, exercise_id, order_index)
				 SELECT day_type, id, order_index FROM exercises WHERE day_type IS NOT NULL`
			],
			'write'
		);
	}
}
