export function isDarkMode(): boolean {
	return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function chartColors() {
	const dark = isDarkMode();
	return {
		blue: dark ? '#3987e5' : '#2a78d6',
		green: '#008300',
		violet: dark ? '#9085e9' : '#4a3aa7',
		red: dark ? '#e66767' : '#e34948',
		orange: dark ? '#d95926' : '#eb6834',
		grid: dark ? '#2c2c2a' : '#e1e0d9',
		muted: '#898781',
		text: dark ? '#ffffff' : '#0b0b0b'
	};
}

export const dayColors = { A: 'blue', B: 'violet', C: 'green' } as const;
