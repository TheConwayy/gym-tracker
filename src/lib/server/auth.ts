import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import type { Cookies } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';

const COOKIE = 'iron_unlock';
// Browsers cap cookies at 400 days.
const MAX_AGE_SECONDS = 400 * 24 * 60 * 60;

/** Compares hashes so neither the length nor the matching prefix shows up in the timing. */
function safeEqual(a: string, b: string): boolean {
	const hash = (s: string) => createHash('sha256').update(s).digest();
	return timingSafeEqual(hash(a), hash(b));
}

/** The cookie proves the passcode was entered without containing it; a new passcode voids it. */
function token(passcode: string): string {
	return createHmac('sha256', passcode).update('iron-unlock-v1').digest('hex');
}

export function hasPasscode(): boolean {
	return Boolean(env.APP_PASSCODE);
}

export function isUnlocked(cookies: Cookies): boolean {
	const cookie = cookies.get(COOKIE);
	return Boolean(env.APP_PASSCODE && cookie && safeEqual(cookie, token(env.APP_PASSCODE)));
}

/** Unlocks this device if the passcode is right. */
export function unlock(cookies: Cookies, attempt: string): boolean {
	const passcode = env.APP_PASSCODE;
	if (!passcode || !safeEqual(attempt, passcode)) return false;
	cookies.set(COOKIE, token(passcode), {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		maxAge: MAX_AGE_SECONDS
	});
	return true;
}
