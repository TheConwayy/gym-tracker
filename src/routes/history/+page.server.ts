import type { PageServerLoad } from './$types';
import { listSessionsWithSummary } from '$lib/server/stats';

export const load: PageServerLoad = async () => {
	return { sessions: await listSessionsWithSummary() };
};
