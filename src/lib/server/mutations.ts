import { db } from './db/client';
import { getPlannedIds } from './stats';
import { DAYS } from '$lib/rotation';
import type { DayType, Exercise } from '$lib/types';

export async function logBodyWeight(weightLbs: number, loggedAt: string, note?: string) {
	await db.execute({
		sql: 'INSERT INTO body_weight (logged_at, weight_lbs, note) VALUES (?, ?, ?)',
		args: [loggedAt, weightLbs, note ?? null]
	});
}

export type NewSetInput = {
	exerciseId: number;
	setNumber: number;
	weightLbs: number;
	reps: number;
};

export async function logSession(
	dayType: DayType,
	performedAt: string,
	sets: NewSetInput[],
	notes?: string
): Promise<number> {
	const { rows } = await db.execute({
		sql: 'INSERT INTO sessions (performed_at, day_type, notes) VALUES (?, ?, ?) RETURNING id',
		args: [performedAt, dayType, notes ?? null]
	});
	const sessionId = Number(rows[0].id);

	for (const set of sets) {
		await db.execute({
			sql: `INSERT INTO logged_sets (session_id, exercise_id, set_number, weight_lbs, reps)
			      VALUES (?, ?, ?, ?, ?)`,
			args: [sessionId, set.exerciseId, set.setNumber, set.weightLbs, set.reps]
		});
	}

	return sessionId;
}

export type ExerciseInput = Omit<Exercise, 'id' | 'days'>;

/** Names must be unique (ignoring case) so history and progress stay unambiguous. */
export async function isNameTaken(name: string, exceptId = 0): Promise<boolean> {
	const { rows } = await db.execute({
		sql: 'SELECT 1 FROM exercises WHERE name = ? COLLATE NOCASE AND id != ? LIMIT 1',
		args: [name, exceptId]
	});
	return rows.length > 0;
}

function exerciseArgs(ex: ExerciseInput) {
	return [
		ex.name,
		ex.sets,
		ex.rep_min,
		ex.rep_max,
		ex.rep_unit,
		ex.form_cue,
		ex.notes,
		ex.demo_url
	];
}

export async function createExercise(ex: ExerciseInput): Promise<number> {
	const { rows } = await db.execute({
		sql: `INSERT INTO exercises (name, sets, rep_min, rep_max, rep_unit, form_cue, notes, demo_url)
		      VALUES (?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
		args: exerciseArgs(ex)
	});
	return Number(rows[0].id);
}

export async function updateExercise(id: number, ex: ExerciseInput) {
	await db.execute({
		sql: `UPDATE exercises SET name = ?, sets = ?, rep_min = ?, rep_max = ?, rep_unit = ?,
		      form_cue = ?, notes = ?, demo_url = ? WHERE id = ?`,
		args: [...exerciseArgs(ex), id]
	});
}

/** Deletes an exercise only if it was never logged, so history can't be broken. */
export async function deleteExercise(id: number): Promise<boolean> {
	const unused = 'NOT EXISTS (SELECT 1 FROM logged_sets WHERE exercise_id = ?)';
	const results = await db.batch(
		[
			{ sql: `DELETE FROM plan_exercises WHERE exercise_id = ? AND ${unused}`, args: [id, id] },
			{ sql: `DELETE FROM exercises WHERE id = ? AND ${unused}`, args: [id, id] }
		],
		'write'
	);
	return results[1].rowsAffected > 0;
}

function addToDayStatement(day: DayType, exerciseId: number) {
	return {
		sql: `INSERT OR IGNORE INTO plan_exercises (day_type, exercise_id, order_index)
		      SELECT ?, id, (SELECT COALESCE(MAX(order_index) + 1, 0) FROM plan_exercises WHERE day_type = ?)
		      FROM exercises WHERE id = ?`,
		args: [day, day, exerciseId]
	};
}

function removeFromDayStatement(day: DayType, exerciseId: number) {
	return {
		sql: 'DELETE FROM plan_exercises WHERE day_type = ? AND exercise_id = ?',
		args: [day, exerciseId]
	};
}

export async function addToDay(day: DayType, exerciseId: number) {
	await db.execute(addToDayStatement(day, exerciseId));
}

export async function removeFromDay(day: DayType, exerciseId: number) {
	await db.execute(removeFromDayStatement(day, exerciseId));
}

/** Puts an exercise on exactly the given days, keeping its position on days it was already on. */
export async function setExerciseDays(exerciseId: number, days: DayType[]) {
	await db.batch(
		DAYS.map((day) =>
			days.includes(day)
				? addToDayStatement(day, exerciseId)
				: removeFromDayStatement(day, exerciseId)
		),
		'write'
	);
}

export async function moveInDay(day: DayType, exerciseId: number, direction: 'up' | 'down') {
	const ids = await getPlannedIds(day);
	const from = ids.indexOf(exerciseId);
	const to = from + (direction === 'up' ? -1 : 1);
	if (from === -1 || to < 0 || to >= ids.length) return;
	[ids[from], ids[to]] = [ids[to], ids[from]];

	await db.batch(
		ids.map((id, index) => ({
			sql: 'UPDATE plan_exercises SET order_index = ? WHERE day_type = ? AND exercise_id = ?',
			args: [index, day, id]
		})),
		'write'
	);
}

export async function renameDay(day: DayType, label: string) {
	await db.execute({
		sql: 'UPDATE plan_days SET label = ? WHERE day_type = ?',
		args: [label, day]
	});
}
