import { redirect, type Handle } from '@sveltejs/kit';
import { dev } from '$app/environment';
import { hasPasscode, isUnlocked } from '$lib/server/auth';
import { db } from '$lib/server/db/client';
import { migrate } from '$lib/server/db/migrate';

let ready: Promise<void> | undefined;

/** Upgrades the database once per server instance, retrying on the next request if it fails. */
function ensureMigrated(): Promise<void> {
	ready ??= migrate(db).catch((err) => {
		ready = undefined;
		throw err;
	});
	return ready;
}

export const handle: Handle = async ({ event, resolve }) => {
	if (event.url.pathname === '/unlock') return resolve(event);

	// Local dev runs open unless a passcode is set; a deployed site without one stays locked.
	const open = dev && !hasPasscode();
	if (!open && !isUnlocked(event.cookies)) {
		const day = event.url.searchParams.get('day');
		const next = event.url.pathname + (day ? `?day=${encodeURIComponent(day)}` : '');
		redirect(303, `/unlock?next=${encodeURIComponent(next)}`);
	}

	await ensureMigrated();
	return resolve(event);
};
