import type { Handle } from '@sveltejs/kit';
import { db } from '$lib/server/db/client';
import { migrate } from '$lib/server/db/migrate';

let ready: Promise<void> | undefined;

/** Upgrades the database once per server instance, retrying on the next request if it fails. */
export const handle: Handle = async ({ event, resolve }) => {
	ready ??= migrate(db).catch((err) => {
		ready = undefined;
		throw err;
	});
	await ready;
	return resolve(event);
};
