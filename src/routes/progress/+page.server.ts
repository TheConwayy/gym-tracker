import type { PageServerLoad } from './$types';
import {
	getBodyWeightSeries,
	getExerciseHistory,
	getVolumeSeries,
	getWeeklySessionCounts,
	listAllExercises
} from '$lib/server/stats';

export const load: PageServerLoad = async ({ url }) => {
	const exercises = await listAllExercises();
	const requestedId = Number(url.searchParams.get('exercise'));
	const selected = exercises.find((e) => e.id === requestedId) ?? exercises[0] ?? null;

	const [bodyWeight, volume, weeklyCounts, exerciseHistory] = await Promise.all([
		getBodyWeightSeries(),
		getVolumeSeries(),
		getWeeklySessionCounts(),
		selected ? getExerciseHistory(selected.id) : Promise.resolve([])
	]);

	return {
		exercises,
		selectedExerciseId: selected?.id ?? null,
		bodyWeight,
		volume,
		weeklyCounts,
		exerciseHistory
	};
};
