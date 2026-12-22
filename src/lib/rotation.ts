import type { DayType } from '$lib/types';

export const DAYS: DayType[] = ['A', 'B', 'C'];

export function isDay(value: unknown): value is DayType {
	return DAYS.includes(value as DayType);
}

export function nextDay(lastDay: DayType | null): DayType {
	if (!lastDay) return 'A';
	const idx = DAYS.indexOf(lastDay);
	return DAYS[(idx + 1) % DAYS.length];
}
