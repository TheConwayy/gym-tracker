import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { getDayLabels, getPlannedIds, listAllExercises } from '$lib/server/stats';
import { addToDay, moveInDay, removeFromDay, renameDay } from '$lib/server/mutations';
import { isDay } from '$lib/rotation';
import type { DayType } from '$lib/types';

export const load: PageServerLoad = async ({ url }) => {
	const requested = url.searchParams.get('day');
	const day: DayType = isDay(requested) ? requested : 'A';
	const [exercises, labels, plannedIds] = await Promise.all([
		listAllExercises(),
		getDayLabels(),
		getPlannedIds(day)
	]);
	return { day, label: labels[day], exercises, plannedIds };
};

/** Reads the day + exercise id that every list button submits. */
async function readTarget(request: Request) {
	const data = await request.formData();
	const day = data.get('day');
	const exerciseId = Number(data.get('exercise_id'));
	return isDay(day) && Number.isInteger(exerciseId) && exerciseId > 0
		? { day, exerciseId, data }
		: null;
}

const invalid = () => fail(400, { error: 'Something was missing from that request. Try again.' });

export const actions: Actions = {
	rename: async ({ request }) => {
		const data = await request.formData();
		const day = data.get('day');
		const label = String(data.get('label') ?? '').trim();
		if (!isDay(day)) return invalid();
		if (!label || label.length > 60) {
			return fail(400, { error: 'Enter a day name (up to 60 characters).' });
		}
		await renameDay(day, label);
		return { renamed: true };
	},
	add: async ({ request }) => {
		const target = await readTarget(request);
		if (!target) return invalid();
		await addToDay(target.day, target.exerciseId);
	},
	remove: async ({ request }) => {
		const target = await readTarget(request);
		if (!target) return invalid();
		await removeFromDay(target.day, target.exerciseId);
	},
	move: async ({ request }) => {
		const target = await readTarget(request);
		if (!target) return invalid();
		await moveInDay(
			target.day,
			target.exerciseId,
			target.data.get('direction') === 'up' ? 'up' : 'down'
		);
	}
};
