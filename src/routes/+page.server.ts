import type { PageServerLoad, Actions } from './$types';
import { fail } from '@sveltejs/kit';
import {
	getBodyWeightSeries,
	getDayLabels,
	getSessionDatesSince,
	getLastSession,
	getLatestBodyWeight
} from '$lib/server/stats';
import { logBodyWeight } from '$lib/server/mutations';
import { nextDay } from '$lib/rotation';

export const load: PageServerLoad = async () => {
	const lastSession = await getLastSession();
	const upcoming = nextDay(lastSession?.day_type ?? null);

	// The server runs in UTC, so send a little extra and let the page count by local date.
	const since = new Date();
	since.setDate(since.getDate() - 9);

	const [recentSessionDates, latestWeight, weightSeries, dayLabels] = await Promise.all([
		getSessionDatesSince(since.toISOString().slice(0, 10)),
		getLatestBodyWeight(),
		getBodyWeightSeries(),
		getDayLabels()
	]);

	return {
		upcoming,
		upcomingLabel: dayLabels[upcoming],
		lastSession,
		recentSessionDates,
		latestWeight,
		recentWeights: weightSeries.slice(-14)
	};
};

export const actions: Actions = {
	logWeight: async ({ request }) => {
		const data = await request.formData();
		const weight = Number(data.get('weight_lbs'));
		const date = String(data.get('logged_at') ?? '');

		if (!weight || weight <= 0 || !date) {
			return fail(400, { error: 'Enter a valid weight and date.' });
		}

		await logBodyWeight(weight, date);
		return { success: true };
	}
};
