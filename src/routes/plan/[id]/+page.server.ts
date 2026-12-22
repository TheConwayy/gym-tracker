import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { countLoggedSets, listAllExercises } from '$lib/server/stats';
import {
	createExercise,
	deleteExercise,
	isNameTaken,
	setExerciseDays,
	updateExercise
} from '$lib/server/mutations';
import { parseExercise } from '$lib/server/exercise-input';
import { isDay } from '$lib/rotation';
import type { DayType } from '$lib/types';

/** Finds the exercise being edited; `null` means the page is creating a new one. */
async function findExercise(param: string) {
	if (param === 'new') return null;
	const exercise = (await listAllExercises()).find((e) => String(e.id) === param);
	if (!exercise) error(404, 'Exercise not found');
	return exercise;
}

function returnDay(url: URL): DayType {
	const day = url.searchParams.get('day');
	return isDay(day) ? day : 'A';
}

export const load: PageServerLoad = async ({ params, url }) => {
	const exercise = await findExercise(params.id);
	return {
		exercise,
		returnDay: returnDay(url),
		loggedSets: exercise ? await countLoggedSets(exercise.id) : 0
	};
};

export const actions: Actions = {
	save: async ({ params, request, url }) => {
		const exercise = await findExercise(params.id);
		const data = await request.formData();
		const parsed = parseExercise(data);
		if (!parsed.ok) return fail(400, { error: parsed.error });
		if (await isNameTaken(parsed.value.name, exercise?.id)) {
			return fail(400, { error: `"${parsed.value.name}" is already in your library.` });
		}

		let id = exercise?.id;
		if (id) await updateExercise(id, parsed.value);
		else id = await createExercise(parsed.value);
		await setExerciseDays(id, data.getAll('days').filter(isDay));

		redirect(303, `/plan?day=${returnDay(url)}`);
	},
	delete: async ({ params, url }) => {
		const exercise = await findExercise(params.id);
		if (!exercise || !(await deleteExercise(exercise.id))) {
			return fail(400, { error: "This exercise has logged sets, so it can't be deleted." });
		}
		redirect(303, `/plan?day=${returnDay(url)}`);
	}
};
