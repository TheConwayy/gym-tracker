/** Canvas can't read CSS variables, so these mirror the values in app.css. */
export function chartColors() {
	return {
		accent: '#ffc21a',
		dayA: '#4d9dff',
		dayB: '#ff6159',
		dayC: '#3ecf8e',
		grid: '#2a2a2f',
		muted: '#9a978f'
	};
}

export const dayColors = { A: 'dayA', B: 'dayB', C: 'dayC' } as const;
