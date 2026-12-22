import 'dotenv/config';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createClient } from '@libsql/client';
import { migrate } from '../src/lib/server/db/migrate.ts';
import { exerciseSeed } from '../src/lib/server/db/exercise-seed.ts';

const schemaPath = fileURLToPath(new URL('../src/lib/server/db/schema.sql', import.meta.url));
const schema = readFileSync(schemaPath, 'utf-8');

const db = createClient({
	url: process.env.TURSO_DATABASE_URL ?? 'file:local.db',
	authToken: process.env.TURSO_AUTH_TOKEN
});

await db.executeMultiple(schema);
await migrate(db);

const { rows } = await db.execute('SELECT COUNT(*) AS count FROM exercises');
const existingCount = Number(rows[0].count);

if (existingCount === 0) {
	for (const ex of exerciseSeed) {
		const { rows: inserted } = await db.execute({
			sql: `INSERT INTO exercises (name, day_type, order_index, sets, rep_min, rep_max, rep_unit, form_cue, notes)
			      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
			args: [
				ex.name,
				ex.day_type,
				ex.order_index,
				ex.sets,
				ex.rep_min,
				ex.rep_max,
				ex.rep_unit,
				ex.form_cue,
				ex.notes
			]
		});
		await db.execute({
			sql: 'INSERT INTO plan_exercises (day_type, exercise_id, order_index) VALUES (?, ?, ?)',
			args: [ex.day_type, inserted[0].id, ex.order_index]
		});
	}
	console.log(`Seeded ${exerciseSeed.length} exercises.`);
} else {
	console.log(`Exercises table already has ${existingCount} rows — skipping seed.`);
}

console.log(`Database ready at ${process.env.TURSO_DATABASE_URL ?? 'file:local.db'}`);
