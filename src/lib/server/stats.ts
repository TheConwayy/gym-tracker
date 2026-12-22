import { db } from './db/client';
import type { BodyWeightEntry, DayType, Exercise, LastSet, LoggedSet, Session } from '$lib/types';

export async function getLastSession(): Promise<Session | null> {
	const { rows } = await db.execute(
		'SELECT * FROM sessions ORDER BY performed_at DESC, id DESC LIMIT 1'
	);
	return (rows[0] as unknown as Session) ?? null;
}

export async function getSessionDatesSince(isoDate: string): Promise<string[]> {
	const { rows } = await db.execute({
		sql: 'SELECT performed_at FROM sessions WHERE performed_at >= ?',
		args: [isoDate]
	});
	return rows.map((r) => String(r.performed_at));
}

/** Every exercise in the library, planned ones first (in day order), then the rest by name. */
export async function listAllExercises(): Promise<Exercise[]> {
	const [{ rows: exercises }, { rows: plan }] = await Promise.all([
		db.execute(
			`SELECT id, name, sets, rep_min, rep_max, rep_unit, form_cue, notes, demo_url
			 FROM exercises ORDER BY name COLLATE NOCASE`
		),
		db.execute(
			'SELECT day_type, exercise_id FROM plan_exercises ORDER BY day_type, order_index, exercise_id'
		)
	]);

	const byId = new Map<number, Exercise>(
		exercises.map((r) => [Number(r.id), { ...(r as unknown as Exercise), days: [] }])
	);
	const planned = new Set<Exercise>();
	for (const row of plan) {
		const exercise = byId.get(Number(row.exercise_id));
		if (!exercise) continue;
		exercise.days.push(row.day_type as DayType);
		planned.add(exercise);
	}
	return [...planned, ...[...byId.values()].filter((e) => !planned.has(e))];
}

export async function getDayLabels(): Promise<Record<DayType, string>> {
	const { rows } = await db.execute('SELECT day_type, label FROM plan_days');
	const labels: Record<DayType, string> = { A: '', B: '', C: '' };
	for (const row of rows) labels[row.day_type as DayType] = String(row.label);
	return labels;
}

/** Exercise ids planned for a day, in order. */
export async function getPlannedIds(dayType: DayType): Promise<number[]> {
	const { rows } = await db.execute({
		sql: `SELECT exercise_id FROM plan_exercises WHERE day_type = ?
		      ORDER BY order_index, exercise_id`,
		args: [dayType]
	});
	return rows.map((r) => Number(r.exercise_id));
}

export async function countLoggedSets(exerciseId: number): Promise<number> {
	const { rows } = await db.execute({
		sql: 'SELECT COUNT(*) AS count FROM logged_sets WHERE exercise_id = ?',
		args: [exerciseId]
	});
	return Number(rows[0].count);
}

/** Sets from each exercise's most recent session, used to prefill weight/reps placeholders
 *  when logging a new session. */
export async function getLastSetsByExercise(): Promise<Map<number, LastSet[]>> {
	const { rows } = await db.execute(`
		SELECT ls.exercise_id, ls.set_number, ls.weight_lbs, ls.reps
		FROM logged_sets ls
		JOIN (
			SELECT exercise_id, MAX(session_id) AS session_id FROM logged_sets GROUP BY exercise_id
		) latest ON latest.exercise_id = ls.exercise_id AND latest.session_id = ls.session_id
		ORDER BY ls.set_number ASC
	`);
	const byExercise = new Map<number, LastSet[]>();
	for (const r of rows) {
		const id = Number(r.exercise_id);
		const list = byExercise.get(id) ?? [];
		list.push({
			set_number: Number(r.set_number),
			weight_lbs: Number(r.weight_lbs),
			reps: Number(r.reps)
		});
		byExercise.set(id, list);
	}
	return byExercise;
}

export async function getLatestBodyWeight(): Promise<BodyWeightEntry | null> {
	const { rows } = await db.execute(
		'SELECT * FROM body_weight ORDER BY logged_at DESC, id DESC LIMIT 1'
	);
	return (rows[0] as unknown as BodyWeightEntry) ?? null;
}

export async function getBodyWeightSeries(): Promise<BodyWeightEntry[]> {
	const { rows } = await db.execute('SELECT * FROM body_weight ORDER BY logged_at ASC');
	return rows as unknown as BodyWeightEntry[];
}

export type SessionSummary = Session & { volume: number; set_count: number };

export async function listSessionsWithSummary(): Promise<SessionSummary[]> {
	const { rows } = await db.execute(`
		SELECT s.*, COALESCE(SUM(ls.weight_lbs * ls.reps), 0) AS volume, COUNT(ls.id) AS set_count
		FROM sessions s
		LEFT JOIN logged_sets ls ON ls.session_id = s.id
		GROUP BY s.id
		ORDER BY s.performed_at DESC, s.id DESC
	`);
	return rows.map((r) => ({
		...(r as unknown as Session),
		volume: Number(r.volume),
		set_count: Number(r.set_count)
	}));
}

export async function getSessionDetail(
	sessionId: number
): Promise<{ session: Session; sets: (LoggedSet & { exercise_name: string })[] } | null> {
	const { rows: sessionRows } = await db.execute({
		sql: 'SELECT * FROM sessions WHERE id = ?',
		args: [sessionId]
	});
	const session = sessionRows[0] as unknown as Session | undefined;
	if (!session) return null;

	const { rows: setRows } = await db.execute({
		sql: `SELECT ls.*, e.name AS exercise_name FROM logged_sets ls
		      JOIN exercises e ON e.id = ls.exercise_id
		      WHERE ls.session_id = ?
		      ORDER BY ls.id ASC`,
		args: [sessionId]
	});

	return { session, sets: setRows as unknown as (LoggedSet & { exercise_name: string })[] };
}

export type VolumePoint = { date: string; day_type: DayType; volume: number };

export async function getVolumeSeries(): Promise<VolumePoint[]> {
	const { rows } = await db.execute(`
		SELECT s.performed_at AS date, s.day_type,
		       COALESCE(SUM(ls.weight_lbs * ls.reps), 0) AS volume
		FROM sessions s
		LEFT JOIN logged_sets ls ON ls.session_id = s.id
		GROUP BY s.id
		ORDER BY s.performed_at ASC
	`);
	return rows.map((r) => ({
		date: r.date as string,
		day_type: r.day_type as DayType,
		volume: Number(r.volume)
	}));
}

export type ExerciseHistoryPoint = { date: string; top_weight: number; total_volume: number };

export async function getExerciseHistory(exerciseId: number): Promise<ExerciseHistoryPoint[]> {
	const { rows } = await db.execute({
		sql: `
			SELECT s.performed_at AS date,
			       MAX(ls.weight_lbs) AS top_weight,
			       SUM(ls.weight_lbs * ls.reps) AS total_volume
			FROM logged_sets ls
			JOIN sessions s ON s.id = ls.session_id
			WHERE ls.exercise_id = ?
			GROUP BY s.id
			ORDER BY s.performed_at ASC
		`,
		args: [exerciseId]
	});
	return rows.map((r) => ({
		date: r.date as string,
		top_weight: Number(r.top_weight),
		total_volume: Number(r.total_volume)
	}));
}

export type WeeklyCount = { week_start: string; count: number };

/** Sessions grouped into Mon–Sun weeks, most recent `weeks` weeks. */
export async function getWeeklySessionCounts(weeks = 8): Promise<WeeklyCount[]> {
	const { rows } = await db.execute(`
		SELECT date(performed_at, 'weekday 0', '-6 days') AS week_start, COUNT(*) AS count
		FROM sessions
		GROUP BY week_start
		ORDER BY week_start ASC
	`);
	const all = rows.map((r) => ({ week_start: r.week_start as string, count: Number(r.count) }));
	return all.slice(-weeks);
}
