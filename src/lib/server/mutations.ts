import { db } from './db/client';
import type { DayType } from '$lib/types';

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
