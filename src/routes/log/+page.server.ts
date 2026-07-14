import { fail, redirect } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';
import { getLastSession, getLastSetsForExercise, listExercisesByDay } from '$lib/server/stats';
import { logSession, type NewSetInput } from '$lib/server/mutations';
import { nextDay } from '$lib/rotation';
import type { DayType } from '$lib/types';

const VALID_DAYS: DayType[] = ['A', 'B', 'C'];

export const load: PageServerLoad = async ({ url }) => {
	const requested = url.searchParams.get('day');
	const lastSession = await getLastSession();
	const dayType: DayType =
		requested && VALID_DAYS.includes(requested as DayType)
			? (requested as DayType)
			: nextDay(lastSession?.day_type ?? null);

	const exercises = await listExercisesByDay(dayType);
	const exercisesWithHistory = await Promise.all(
		exercises.map(async (exercise) => ({
			...exercise,
			lastSets: await getLastSetsForExercise(exercise.id)
		}))
	);

	return {
		dayType,
		exercises: exercisesWithHistory,
		today: new Date().toISOString().slice(0, 10)
	};
};

export const actions: Actions = {
	default: async ({ request }) => {
		const data = await request.formData();
		const dayType = String(data.get('day_type'));
		const performedAt = String(data.get('performed_at') ?? '');
		const notesRaw = String(data.get('notes') ?? '').trim();

		if (!VALID_DAYS.includes(dayType as DayType) || !performedAt) {
			return fail(400, { error: 'Missing workout day or date.' });
		}

		const setsByKey = new Map<string, NewSetInput>();

		for (const [key, value] of data.entries()) {
			const match = key.match(/^set_(\d+)_(\d+)_(weight|reps)$/);
			if (!match || typeof value !== 'string' || value === '') continue;

			const [, exerciseIdStr, setNumberStr, field] = match;
			const mapKey = `${exerciseIdStr}_${setNumberStr}`;
			const entry = setsByKey.get(mapKey) ?? {
				exerciseId: Number(exerciseIdStr),
				setNumber: Number(setNumberStr),
				weightLbs: 0,
				reps: 0
			};

			if (field === 'weight') entry.weightLbs = Number(value);
			else entry.reps = Number(value);

			setsByKey.set(mapKey, entry);
		}

		const completeSets = [...setsByKey.values()].filter((s) => s.weightLbs > 0 && s.reps > 0);

		if (completeSets.length === 0) {
			return fail(400, { error: 'Log at least one complete set (weight and reps).' });
		}

		const sessionId = await logSession(
			dayType as DayType,
			performedAt,
			completeSets,
			notesRaw || undefined
		);

		redirect(303, `/history/${sessionId}`);
	}
};
