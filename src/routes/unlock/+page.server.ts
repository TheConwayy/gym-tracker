import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { hasPasscode, isUnlocked, unlock } from '$lib/server/auth';

/** Only allows paths on this site, so a crafted link can't redirect elsewhere after unlocking. */
function nextPath(url: URL): string {
	const next = url.searchParams.get('next') ?? '/';
	const target = URL.canParse(next, url.origin) ? new URL(next, url.origin) : null;
	return target?.origin === url.origin ? target.pathname + target.search : '/';
}

export const load: PageServerLoad = async ({ cookies, url }) => {
	if (isUnlocked(cookies)) redirect(303, nextPath(url));
	return { configured: hasPasscode() };
};

export const actions: Actions = {
	default: async ({ request, cookies, url }) => {
		const passcode = String((await request.formData()).get('passcode') ?? '').trim();
		if (!unlock(cookies, passcode)) {
			// Slows down guessing.
			await new Promise((resolve) => setTimeout(resolve, 600));
			return fail(401, { error: 'Wrong passcode.' });
		}
		redirect(303, nextPath(url));
	}
};
