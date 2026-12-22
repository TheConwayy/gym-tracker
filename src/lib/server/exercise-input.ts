import type { ExerciseInput } from './mutations';

type Parsed = { ok: true; value: ExerciseInput } | { ok: false; error: string };

/** Validates the exercise fields shared by the plan editor and the mid-workout "create" form. */
export function parseExercise(data: FormData): Parsed {
	const text = (key: string) => String(data.get(key) ?? '').trim();
	const bad = (error: string): Parsed => ({ ok: false, error });

	const name = text('name').replace(/\s+/g, ' ');
	if (!name || name.length > 100) return bad('Enter a name (up to 100 characters).');

	const sets = Number(text('sets'));
	if (!Number.isInteger(sets) || sets < 1 || sets > 20) return bad('Sets must be 1–20.');

	const repMin = Number(text('rep_min'));
	const repMax = Number(text('rep_max'));
	if (![repMin, repMax].every((n) => Number.isInteger(n) && n >= 1 && n <= 9999)) {
		return bad('Enter a whole number for the min and max target.');
	}
	if (repMin > repMax) return bad("The min target can't be higher than the max.");

	const repUnit = text('rep_unit');
	if (repUnit !== 'reps' && repUnit !== 'sec') return bad('Pick reps or seconds.');

	let demoUrl: string | null = null;
	if (text('demo_url')) {
		const url = URL.canParse(text('demo_url')) ? new URL(text('demo_url')) : null;
		if (!url || !['http:', 'https:'].includes(url.protocol)) {
			return bad('The demo link must be a full http(s) URL.');
		}
		demoUrl = url.href;
	}

	return {
		ok: true,
		value: {
			name,
			sets,
			rep_min: repMin,
			rep_max: repMax,
			rep_unit: repUnit,
			form_cue: text('form_cue') || null,
			notes: text('notes') || null,
			demo_url: demoUrl
		}
	};
}
