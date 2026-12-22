<script lang="ts">
	import { enhance } from '$app/forms';
	import DemoLink from '$lib/components/DemoLink.svelte';
	import { DAYS } from '$lib/rotation';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const ex = $derived(data.exercise);
	const title = $derived(ex ? 'Edit Exercise' : 'New Exercise');
	const checkedDays = $derived(ex ? ex.days : [data.returnDay]);
</script>

<svelte:head>
	<title>{title} — Gym Tracker</title>
</svelte:head>

<a href="/plan?day={data.returnDay}" class="back-link">&larr; Plan</a>
<h1>{title}</h1>

<form method="POST" action="?day={data.returnDay}&/save" use:enhance class="card">
	<div class="field">
		<label for="name">Name</label>
		<input id="name" name="name" value={ex?.name ?? ''} maxlength="100" required />
	</div>

	<fieldset>
		<legend>Days</legend>
		<div class="days">
			{#each DAYS as day (day)}
				<label>
					<input type="checkbox" name="days" value={day} checked={checkedDays.includes(day)} />
					Day {day}
				</label>
			{/each}
		</div>
	</fieldset>

	<div class="row">
		<div class="field">
			<label for="sets">Sets</label>
			<input id="sets" name="sets" type="number" min="1" max="20" value={ex?.sets ?? 3} required />
		</div>
		<div class="field">
			<label for="rep_min">Min</label>
			<input id="rep_min" name="rep_min" type="number" min="1" value={ex?.rep_min ?? 8} required />
		</div>
		<div class="field">
			<label for="rep_max">Max</label>
			<input id="rep_max" name="rep_max" type="number" min="1" value={ex?.rep_max ?? 12} required />
		</div>
		<div class="field">
			<label for="rep_unit">Unit</label>
			<select id="rep_unit" name="rep_unit" value={ex?.rep_unit ?? 'reps'}>
				<option value="reps">Reps</option>
				<option value="sec">Seconds</option>
			</select>
		</div>
	</div>

	<div class="field">
		<label for="form_cue">Form cue (optional)</label>
		<textarea id="form_cue" name="form_cue" rows="2" value={ex?.form_cue ?? ''}></textarea>
	</div>
	<div class="field">
		<label for="notes">Notes (optional)</label>
		<textarea id="notes" name="notes" rows="2" value={ex?.notes ?? ''}></textarea>
	</div>
	<div class="field">
		<label for="demo_url">Demo link (optional — blank searches YouTube for the name)</label>
		<input
			id="demo_url"
			name="demo_url"
			type="url"
			placeholder="https://"
			value={ex?.demo_url ?? ''}
		/>
	</div>

	{#if form?.error}
		<p class="error" role="alert">{form.error}</p>
	{/if}

	<div class="actions">
		<button class="btn" type="submit">Save</button>
		{#if ex}<DemoLink exercise={ex} />{/if}
	</div>
</form>

{#if ex}
	{#if data.loggedSets > 0}
		<p class="muted">
			This exercise has {data.loggedSets} logged {data.loggedSets === 1 ? 'set' : 'sets'}, so it can't
			be deleted. Uncheck its days to take it out of your plan and keep the history.
		</p>
	{:else}
		<form
			method="POST"
			action="?day={data.returnDay}&/delete"
			use:enhance={({ cancel }) => {
				if (!confirm(`Delete "${ex.name}" for good?`)) cancel();
			}}
		>
			<button class="btn btn-secondary btn-danger" type="submit">Delete exercise</button>
		</form>
	{/if}
{/if}

<style>
	.back-link {
		display: inline-block;
		margin-bottom: 1rem;
		color: var(--color-text-muted);
		text-decoration: none;
		font-size: 0.9rem;
	}

	.muted {
		color: var(--color-text-muted);
		font-size: 0.85rem;
	}

	.error {
		color: var(--color-danger);
		font-size: 0.85rem;
	}

	.card {
		margin-bottom: 1rem;
	}

	fieldset {
		border: none;
		margin: 0 0 0.85rem;
		padding: 0;
	}

	legend {
		font-size: 0.85rem;
		color: var(--color-text-muted);
		padding: 0;
		margin-bottom: 0.3rem;
	}

	.days {
		display: flex;
		gap: 1.25rem;
	}

	.days label {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		min-height: 2.5rem;
	}

	.days input {
		width: 1.2rem;
		height: 1.2rem;
	}

	.row {
		display: grid;
		grid-template-columns: repeat(3, 1fr) 1.6fr;
		gap: 0.5rem;
	}

	.row .field {
		min-width: 0;
	}

	.row input,
	.row select {
		width: 100%;
	}

	.actions {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}
</style>
