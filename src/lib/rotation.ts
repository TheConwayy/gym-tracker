import type { DayType } from '$lib/types';

const ORDER: DayType[] = ['A', 'B', 'C'];

export const DAY_LABELS: Record<DayType, string> = {
	A: 'Day A — Lower Body + Core',
	B: 'Day B — Upper Body Push',
	C: 'Day C — Upper Body Pull'
};

export function nextDay(lastDay: DayType | null): DayType {
	if (!lastDay) return 'A';
	const idx = ORDER.indexOf(lastDay);
	return ORDER[(idx + 1) % ORDER.length];
}
