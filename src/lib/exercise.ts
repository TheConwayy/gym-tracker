import type { Exercise } from '$lib/types';

type DemoSource = Pick<Exercise, 'name' | 'demo_url'>;

/** Where the "Demo" button goes: the saved link, or a video search for the exercise name. */
export function demoHref({ name, demo_url }: DemoSource): string {
	if (demo_url) return demo_url;
	// "Leg Press (or Back Squat)" searches better as "Leg Press".
	const term = name.replace(/\(.*?\)/g, '').trim() || name;
	return `https://www.youtube.com/results?search_query=${encodeURIComponent(`${term} exercise proper form`)}`;
}

export function targetText(ex: Pick<Exercise, 'sets' | 'rep_min' | 'rep_max' | 'rep_unit'>): string {
	const range = ex.rep_min === ex.rep_max ? `${ex.rep_min}` : `${ex.rep_min}–${ex.rep_max}`;
	return `${ex.sets} × ${range} ${ex.rep_unit}`;
}
