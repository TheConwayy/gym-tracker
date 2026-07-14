import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { getSessionDetail } from '$lib/server/stats';

export const load: PageServerLoad = async ({ params }) => {
	const id = Number(params.id);
	if (!Number.isInteger(id)) error(404, 'Session not found');

	const detail = await getSessionDetail(id);
	if (!detail) error(404, 'Session not found');

	const byExercise = new Map<string, typeof detail.sets>();
	for (const set of detail.sets) {
		const list = byExercise.get(set.exercise_name) ?? [];
		list.push(set);
		byExercise.set(set.exercise_name, list);
	}

	return {
		session: detail.session,
		exercises: [...byExercise.entries()].map(([name, sets]) => ({ name, sets }))
	};
};
