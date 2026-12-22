import { fail, redirect } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';
import {
	getDayLabels,
	getLastSession,
	getLastSetsByExercise,
	getPlannedIds,
	listAllExercises
} from '$lib/server/stats';
import {
	createExercise,
	isNameTaken,
	logSession,
	type NewSetInput
} from '$lib/server/mutations';
import { parseExercise } from '$lib/server/exercise-input';
import { isDay, nextDay } from '$lib/rotation';
import type { DayType, LastSet } from '$lib/types';

export const load: PageServerLoad = async ({ url }) => {
	const requested = url.searchParams.get('day');
	const dayType: DayType = isDay(requested)
		? requested
		: nextDay((await getLastSession())?.day_type ?? null);

	const [exercises, lastSets, plannedIds, labels] = await Promise.all([
		listAllExercises(),
		getLastSetsByExercise(),
		getPlannedIds(dayType),
		getDayLabels()
	]);

	return {
		dayType,
		label: labels[dayType],
		plannedIds,
		library: exercises.map((e) => ({ ...e, lastSets: lastSets.get(e.id) ?? [] })),
		today: new Date().toISOString().slice(0, 10)
	};
};

export const actions: Actions = {
	save: async ({ request }) => {
		const data = await request.formData();
		const dayType = data.get('day_type');
		const performedAt = String(data.get('performed_at') ?? '');
		const notesRaw = String(data.get('notes') ?? '').trim();

		if (!isDay(dayType) || !performedAt) {
			return fail(400, { error: 'Missing workout day or date.' });
		}

		const setsByKey = new Map<string, Omit<NewSetInput, 'weightLbs'> & { weightLbs: number | null }>();

		for (const [key, value] of data.entries()) {
			const match = key.match(/^set_(\d+)_(\d+)_(weight|reps)$/);
			if (!match || typeof value !== 'string' || value === '') continue;

			const [, exerciseIdStr, setNumberStr, field] = match;
			const mapKey = `${exerciseIdStr}_${setNumberStr}`;
			const entry = setsByKey.get(mapKey) ?? {
				exerciseId: Number(exerciseIdStr),
				setNumber: Number(setNumberStr),
				weightLbs: null,
				reps: 0
			};

			if (field === 'weight') entry.weightLbs = Number(value);
			else entry.reps = Number(value);

			setsByKey.set(mapKey, entry);
		}

		const completeSets: NewSetInput[] = [];
		for (const set of setsByKey.values()) {
			if (!(set.reps > 0)) continue;
			// Don't guess at a missing weight: dropping the set or saving 0 would both be wrong.
			if (set.weightLbs === null || !(set.weightLbs >= 0)) {
				const exercise = (await listAllExercises()).find((e) => e.id === set.exerciseId);
				return fail(400, {
					error: `${exercise?.name ?? 'An exercise'} set #${set.setNumber} has no weight. Enter 0 for bodyweight.`
				});
			}
			completeSets.push({ ...set, weightLbs: set.weightLbs });
		}

		if (completeSets.length === 0) {
			return fail(400, { error: 'Log at least one complete set (weight and reps).' });
		}

		const sessionId = await logSession(
			dayType,
			performedAt,
			completeSets,
			notesRaw || undefined
		);

		redirect(303, `/history/${sessionId}`);
	},

	/** Adds a brand-new exercise to the library without leaving the workout in progress. */
	create: async ({ request }) => {
		const parsed = parseExercise(await request.formData());
		if (!parsed.ok) return fail(400, { createError: parsed.error });
		if (await isNameTaken(parsed.value.name)) {
			return fail(400, { createError: `"${parsed.value.name}" is already in your library.` });
		}
		const id = await createExercise(parsed.value);
		return { created: { id, ...parsed.value, days: [] as DayType[], lastSets: [] as LastSet[] } };
	}
};
