<script lang="ts">
	import { enhance } from '$app/forms';
	import DayTabs from '$lib/components/DayTabs.svelte';
	import DemoLink from '$lib/components/DemoLink.svelte';
	import { targetText } from '$lib/exercise';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const planned = $derived(
		data.plannedIds.flatMap((id) => data.exercises.find((e) => e.id === id) ?? [])
	);
	const available = $derived(data.exercises.filter((e) => !data.plannedIds.includes(e.id)));
</script>

<svelte:head>
	<title>Plan — Gym Tracker</title>
</svelte:head>

<h1>Plan</h1>

<DayTabs base="/plan" active={data.day} />

{#if form?.error}
	<p class="error" role="alert">{form.error}</p>
{/if}

{#key data.day}
	<form
		method="POST"
		action="?day={data.day}&/rename"
		use:enhance={() =>
			({ update }) =>
				update({ reset: false })}
		class="inline-form"
	>
		<input type="hidden" name="day" value={data.day} />
		<div class="field">
			<label for="label">Day {data.day} name</label>
			<input id="label" name="label" value={data.label} maxlength="60" required />
		</div>
		<button class="btn btn-secondary" type="submit">{form?.renamed ? 'Saved' : 'Rename'}</button>
	</form>
{/key}

<ol class="exercises">
	{#each planned as exercise, i (exercise.id)}
		<li class="card">
			<form method="POST" action="?day={data.day}&/move" use:enhance class="order">
				<input type="hidden" name="day" value={data.day} />
				<input type="hidden" name="exercise_id" value={exercise.id} />
				<button
					name="direction"
					value="up"
					disabled={i === 0}
					aria-label="Move {exercise.name} up">↑</button
				>
				<button
					name="direction"
					value="down"
					disabled={i === planned.length - 1}
					aria-label="Move {exercise.name} down">↓</button
				>
			</form>
			<div class="info">
				<h2>{exercise.name}</h2>
				<p class="muted">{targetText(exercise)}</p>
				<div class="actions">
					<a class="btn btn-secondary btn-small" href="/plan/{exercise.id}?day={data.day}">Edit</a>
					<DemoLink {exercise} />
					<form method="POST" action="?day={data.day}&/remove" use:enhance>
						<input type="hidden" name="day" value={data.day} />
						<input type="hidden" name="exercise_id" value={exercise.id} />
						<button
							class="btn btn-secondary btn-small btn-danger"
							aria-label="Remove {exercise.name} from Day {data.day}">Remove</button
						>
					</form>
				</div>
			</div>
		</li>
	{:else}
		<li class="muted">Nothing planned for Day {data.day} yet.</li>
	{/each}
</ol>

<section class="card">
	<h2>Add to Day {data.day}</h2>
	{#if available.length > 0}
		<form method="POST" action="?day={data.day}&/add" use:enhance class="inline-form">
			<input type="hidden" name="day" value={data.day} />
			<div class="field">
				<label for="exercise_id">From your library</label>
				<select id="exercise_id" name="exercise_id" required>
					{#each available as exercise (exercise.id)}
						<option value={exercise.id}>{exercise.name}</option>
					{/each}
				</select>
			</div>
			<button class="btn" type="submit">Add</button>
		</form>
	{/if}
	<a class="btn btn-secondary btn-small" href="/plan/new?day={data.day}">+ New exercise</a>
</section>

<details class="card">
	<summary>All exercises ({data.exercises.length})</summary>
	<ul class="library">
		{#each data.exercises as exercise (exercise.id)}
			<li>
				<a href="/plan/{exercise.id}?day={data.day}">{exercise.name}</a>
				<span>
					{#each exercise.days as d (d)}
						<span class="badge badge-{d.toLowerCase()}">{d}</span>
					{:else}
						<span class="muted">Not in plan</span>
					{/each}
				</span>
			</li>
		{/each}
	</ul>
</details>

<style>
	.muted {
		color: var(--color-text-muted);
		font-size: 0.85rem;
	}

	.error {
		color: var(--color-danger);
		font-size: 0.85rem;
	}

	h2 {
		font-size: 1.05rem;
		overflow-wrap: anywhere;
	}

	.inline-form {
		display: flex;
		align-items: flex-end;
		gap: 0.75rem;
		margin: 0.75rem 0;
	}

	.inline-form .field {
		flex: 1;
		min-width: 0;
		margin-bottom: 0;
	}

	.inline-form input,
	.inline-form select {
		width: 100%;
	}

	.exercises {
		list-style: none;
		margin: 0 0 1rem;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.exercises .card {
		display: flex;
		gap: 0.9rem;
	}

	.info {
		flex: 1;
		min-width: 0;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	.order {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}

	.order button {
		width: 2.5rem;
		height: 2.5rem;
		background: var(--color-bg);
		border: 1px solid var(--color-border);
		border-radius: 8px;
		cursor: pointer;
		touch-action: manipulation;
	}

	.order button:disabled {
		opacity: 0.3;
		cursor: default;
	}

	details {
		margin-top: 1rem;
	}

	summary {
		cursor: pointer;
		font-weight: 600;
	}

	.library {
		list-style: none;
		margin: 0.5rem 0 0;
		padding: 0;
	}

	.library li {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 0.75rem;
		padding: 0.6rem 0;
		border-top: 1px solid var(--color-border);
	}

	.library li > span {
		flex-shrink: 0;
	}
</style>
