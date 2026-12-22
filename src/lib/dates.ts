/** YYYY-MM-DD in this device's time zone. (`toISOString()` is UTC, so evenings become tomorrow.) */
export function localDate(d = new Date()): string {
	const month = String(d.getMonth() + 1).padStart(2, '0');
	const day = String(d.getDate()).padStart(2, '0');
	return `${d.getFullYear()}-${month}-${day}`;
}

export function localDaysAgo(days: number): string {
	const d = new Date();
	d.setDate(d.getDate() - days);
	return localDate(d);
}
