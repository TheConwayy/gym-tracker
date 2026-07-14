<script lang="ts">
	import { DAY_LABELS } from '$lib/rotation';
	import type { DayType } from '$lib/types';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const days: DayType[] = ['A', 'B', 'C'];

	function placeholderFor(
		exercise: (typeof data.exercises)[number],
		setNumber: number
	): { weight: number; reps: number } | null {
		const match = exercise.lastSets.find((s) => s.set_number === setNumber);
		return match ? { weight: match.weight_lbs, reps: match.reps } : null;
	}
</script>

<svelte:head>
	<title>Log Workout — Gym Tracker</title>
</svelte:head>

<h1>Log Workout</h1>

<div class="day-tabs">
	{#each days as d (d)}
		<a href="/log?day={d}" class="day-tab badge-{d.toLowerCase()}" class:active={d === data.dayType}>
			Day {d}
		</a>
	{/each}
</div>
<p class="muted day-label">{DAY_LABELS[data.dayType]}</p>

<form method="POST" class="log-form">
	<input type="hidden" name="day_type" value={data.dayType} />

	<div class="field">
		<label for="performed_at">Date</label>
		<input id="performed_at" name="performed_at" type="date" value={data.today} required />
	</div>

	{#each data.exercises as exercise (exercise.id)}
		<section class="card exercise-card">
			<h2>{exercise.name}</h2>
			<p class="target muted">
				{exercise.sets} × {exercise.rep_min}{exercise.rep_min !== exercise.rep_max
					? `–${exercise.rep_max}`
					: ''}
				{exercise.rep_unit === 'sec' ? 'sec' : 'reps'}
			</p>
			{#if exercise.form_cue}
				<p class="cue">{exercise.form_cue}</p>
			{/if}

			<div class="set-rows">
				<div class="set-row set-row-header muted">
					<span></span>
					<span>Weight (lbs)</span>
					<span>{exercise.rep_unit === 'sec' ? 'Sec' : 'Reps'}</span>
				</div>
				{#each Array(exercise.sets) as _, i (i)}
					{@const setNumber = i + 1}
					{@const placeholder = placeholderFor(exercise, setNumber)}
					<div class="set-row">
						<span class="set-index muted">#{setNumber}</span>
						<input
							type="number"
							inputmode="decimal"
							step="2.5"
							min="0"
							name="set_{exercise.id}_{setNumber}_weight"
							placeholder={placeholder ? String(placeholder.weight) : '—'}
						/>
						<input
							type="number"
							inputmode="numeric"
							min="0"
							name="set_{exercise.id}_{setNumber}_reps"
							placeholder={placeholder ? String(placeholder.reps) : '—'}
						/>
					</div>
				{/each}
			</div>
		</section>
	{/each}

	<div class="field">
		<label for="notes">Notes (optional)</label>
		<textarea id="notes" name="notes" rows="2"></textarea>
	</div>

	{#if form?.error}
		<p class="error">{form.error}</p>
	{/if}

	<button class="btn save-btn" type="submit">Save Session</button>
</form>

<style>
	.day-tabs {
		display: flex;
		gap: 0.5rem;
		margin-bottom: 0.25rem;
	}

	.day-tab {
		flex: 1;
		text-align: center;
		padding: 0.6rem;
		border-radius: 999px;
		text-decoration: none;
		font-weight: 600;
		font-size: 0.9rem;
		border: 1px solid var(--color-border);
		color: var(--color-text-muted);
	}

	.day-tab.active.badge-a {
		background: var(--color-accent-a);
		color: white;
		border-color: var(--color-accent-a);
	}
	.day-tab.active.badge-b {
		background: var(--color-accent-b);
		color: white;
		border-color: var(--color-accent-b);
	}
	.day-tab.active.badge-c {
		background: var(--color-accent-c);
		color: white;
		border-color: var(--color-accent-c);
	}

	.day-label {
		margin-bottom: 1rem;
		font-size: 0.9rem;
	}

	.muted {
		color: var(--color-text-muted);
	}

	.log-form {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.exercise-card h2 {
		font-size: 1.05rem;
	}

	.target {
		font-size: 0.85rem;
		margin-bottom: 0.25rem;
	}

	.cue {
		font-size: 0.85rem;
		font-style: italic;
		margin-bottom: 0.75rem;
	}

	.set-rows {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.set-row {
		display: grid;
		grid-template-columns: 2.5rem 1fr 1fr;
		gap: 0.5rem;
		align-items: center;
	}

	.set-row-header {
		font-size: 0.75rem;
	}

	.set-index {
		font-size: 0.85rem;
	}

	.set-row input {
		background: var(--color-bg);
		border: 1px solid var(--color-border);
		border-radius: 8px;
		padding: 0.6rem;
		font-size: 1rem;
		width: 100%;
		min-width: 0;
	}

	textarea {
		background: var(--color-bg);
		border: 1px solid var(--color-border);
		border-radius: 8px;
		padding: 0.6rem;
		font-size: 1rem;
		resize: vertical;
	}

	.save-btn {
		width: 100%;
		padding: 0.9rem;
		font-size: 1.05rem;
	}

	.error {
		color: var(--color-danger);
		font-size: 0.85rem;
	}
</style>
