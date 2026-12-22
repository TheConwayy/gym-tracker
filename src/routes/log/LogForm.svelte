<script lang="ts">
	import { onMount } from 'svelte';
	import { enhance } from '$app/forms';
	import DemoLink from '$lib/components/DemoLink.svelte';
	import { localDate } from '$lib/dates';
	import { targetText } from '$lib/exercise';
	import type { DayType, Exercise, LastSet } from '$lib/types';

	type LogExercise = Exercise & { lastSets: LastSet[] };
	type Draft = {
		savedAt: number;
		itemIds: number[];
		values: Record<string, number | null>;
		notes: string;
		date: string;
	};

	let {
		dayType,
		plannedIds,
		library,
		error
	}: {
		dayType: DayType;
		plannedIds: number[];
		library: LogExercise[];
		error?: string;
	} = $props();

	// The parent remounts this component per day, so starting from the initial props is intended.
	// svelte-ignore state_referenced_locally
	let itemIds = $state([...plannedIds]);
	let date = $state(localDate());
	let values = $state<Record<string, number | null>>({});
	let notes = $state('');
	/** Exercises created during this workout, which the loaded library doesn't contain yet. */
	let created = $state<LogExercise[]>([]);
	let removed = $state<{ id: number; index: number } | null>(null);
	let restored = $state(false);
	let saving = $state(false);

	const all = $derived([
		...library,
		...created.filter((c) => !library.some((e) => e.id === c.id))
	]);
	const items = $derived(itemIds.flatMap((id) => all.find((e) => e.id === id) ?? []));

	// --- Draft: phones often drop a background tab (e.g. after opening a demo), so the workout in
	// progress is kept in this browser until it's saved.
	const DRAFT_MAX_AGE_MS = 12 * 60 * 60 * 1000;
	// svelte-ignore state_referenced_locally
	const draftKey = `gym-draft-${dayType}`;
	let draftReady = $state(false);
	let submitted = false;

	onMount(() => {
		try {
			const draft: Draft | null = JSON.parse(localStorage.getItem(draftKey) ?? 'null');
			if (draft && Date.now() - draft.savedAt < DRAFT_MAX_AGE_MS) {
				itemIds = draft.itemIds.filter((id) => all.some((e) => e.id === id));
				values = draft.values;
				notes = draft.notes;
				date = draft.date;
				restored = true;
			}
		} catch {
			// Storage unavailable or unreadable: start fresh.
		}
		draftReady = true;

		// A home-screen app can stay open for days: move an untouched form on to the current date.
		const loadedDate = localDate();
		const onVisible = () => {
			if (document.visibilityState !== 'visible' || hasEntries() || date !== loadedDate) return;
			date = localDate();
		};
		document.addEventListener('visibilitychange', onVisible);
		return () => document.removeEventListener('visibilitychange', onVisible);
	});

	function hasEntries() {
		return (
			notes !== '' ||
			Object.values(values).some((v) => v != null) ||
			itemIds.join() !== plannedIds.join()
		);
	}

	$effect(() => {
		if (!draftReady) return;
		const draft: Draft = {
			savedAt: Date.now(),
			itemIds: $state.snapshot(itemIds),
			values: $state.snapshot(values),
			notes,
			date
		};
		if (submitted) return;
		try {
			if (hasEntries()) localStorage.setItem(draftKey, JSON.stringify(draft));
			else localStorage.removeItem(draftKey);
		} catch {
			// Logging still works without a draft.
		}
	});

	function startOver() {
		if (!confirm('Clear everything entered for this workout?')) return;
		itemIds = [...plannedIds];
		values = {};
		notes = '';
		date = localDate();
		removed = null;
		restored = false;
	}

	// --- Adding and removing exercises (this session only; the plan is untouched)
	let dialog: HTMLDialogElement;
	let query = $state('');
	let createError = $state('');

	const matches = $derived(
		all.filter(
			(e) =>
				!itemIds.includes(e.id) && e.name.toLowerCase().includes(query.trim().toLowerCase())
		)
	);

	function openPicker() {
		query = '';
		createError = '';
		dialog.showModal();
	}

	function add(id: number) {
		if (!itemIds.includes(id)) itemIds.push(id);
		if (removed?.id === id) removed = null;
		dialog.close();
	}

	function remove(id: number) {
		const index = itemIds.indexOf(id);
		itemIds.splice(index, 1);
		removed = { id, index };
	}

	function undoRemove() {
		if (!removed) return;
		itemIds.splice(removed.index, 0, removed.id);
		removed = null;
	}
</script>

{#snippet undoNotice()}
	<div class="card notice" role="status">
		<span>Removed {all.find((e) => e.id === removed?.id)?.name}.</span>
		<button type="button" class="btn btn-secondary btn-small" onclick={undoRemove}>Undo</button>
	</div>
{/snippet}

{#if restored}
	<div class="card notice">
		<span>Picked up your unsaved workout.</span>
		<button type="button" class="btn btn-secondary btn-small" onclick={startOver}>Start over</button>
	</div>
{/if}

<form
	method="POST"
	action="?day={dayType}&/save"
	class="log-form"
	use:enhance={() => {
		saving = true;
		return async ({ result, update }) => {
			// A redirect to /unlock means nothing was saved, so keep the draft then.
			if (result.type === 'redirect' && result.location.startsWith('/history/')) {
				submitted = true;
				try {
					localStorage.removeItem(draftKey);
				} catch {
					// Nothing was stored.
				}
			}
			await update({ reset: false });
			saving = false;
		};
	}}
>
	<input type="hidden" name="day_type" value={dayType} />

	<div class="field">
		<label for="performed_at">Date</label>
		<input id="performed_at" name="performed_at" type="date" bind:value={date} required />
	</div>

	{#each items as exercise, index (exercise.id)}
		{#if removed?.index === index}{@render undoNotice()}{/if}
		<section class="card exercise-card">
			<h2>{exercise.name}</h2>
			<p class="target muted">{targetText(exercise)}</p>
			{#if exercise.form_cue}
				<p class="cue">{exercise.form_cue}</p>
			{/if}
			{#if exercise.notes}
				<p class="target muted">{exercise.notes}</p>
			{/if}
			<div class="card-actions">
				<DemoLink {exercise} />
				<button
					type="button"
					class="btn btn-secondary btn-small btn-quiet"
					aria-label="Remove {exercise.name} from this workout"
					onclick={() => remove(exercise.id)}>Remove</button
				>
			</div>

			<div class="set-rows">
				<div class="set-row set-row-header muted">
					<span></span>
					<span>Weight (lbs)</span>
					<span>{exercise.rep_unit === 'sec' ? 'Sec' : 'Reps'}</span>
				</div>
				{#each Array(exercise.sets) as _, i (i)}
					{@const setNumber = i + 1}
					{@const last = exercise.lastSets.find((s) => s.set_number === setNumber)}
					{@const key = `set_${exercise.id}_${setNumber}`}
					<div class="set-row">
						<span class="set-index muted">#{setNumber}</span>
						<input
							type="number"
							inputmode="decimal"
							step="2.5"
							min="0"
							name="{key}_weight"
							aria-label="{exercise.name} set {setNumber} weight"
							placeholder={last ? String(last.weight_lbs) : '—'}
							bind:value={() => values[`${key}_weight`], (v) => (values[`${key}_weight`] = v)}
						/>
						<input
							type="number"
							inputmode="numeric"
							min="0"
							name="{key}_reps"
							aria-label="{exercise.name} set {setNumber} {exercise.rep_unit}"
							placeholder={last ? String(last.reps) : '—'}
							bind:value={() => values[`${key}_reps`], (v) => (values[`${key}_reps`] = v)}
						/>
					</div>
				{/each}
			</div>
		</section>
	{/each}

	{#if removed && removed.index >= items.length}{@render undoNotice()}{/if}

	<button type="button" class="btn btn-secondary" onclick={openPicker}>+ Add exercise</button>

	<div class="field">
		<label for="notes">Notes (optional)</label>
		<textarea id="notes" name="notes" rows="2" bind:value={notes}></textarea>
	</div>

	{#if error}
		<p class="error" role="alert">{error}</p>
	{/if}

	<button class="btn save-btn" type="submit" disabled={saving}>
		{saving ? 'Saving…' : 'Save Session'}
	</button>
</form>

<dialog bind:this={dialog} aria-labelledby="picker-title">
	<div class="dialog-head">
		<h2 id="picker-title">Add exercise</h2>
		<button type="button" class="btn btn-secondary btn-small" onclick={() => dialog.close()}>
			Close
		</button>
	</div>

	<form
		method="POST"
		action="?day={dayType}&/create"
		use:enhance={() => {
			createError = '';
			return ({ result }) => {
				// Handled here rather than with update(), so the workout in progress isn't reloaded.
				if (result.type === 'redirect') location.assign(result.location);
				else if (result.type === 'success' && result.data?.created) {
					const exercise = result.data.created as LogExercise;
					created.push(exercise);
					add(exercise.id);
				} else if (result.type === 'failure') {
					createError = String(result.data?.createError ?? 'Could not create that exercise.');
				} else {
					createError = 'Could not reach the server. Try again.';
				}
			};
		}}
	>
		<div class="field">
			<label for="picker-name">Search, or type a new name</label>
			<input
				id="picker-name"
				name="name"
				bind:value={query}
				onkeydown={(e) => {
					// Enter while searching shouldn't create an exercise named after the search.
					if (e.key === 'Enter') e.preventDefault();
				}}
				maxlength="100"
				autocomplete="off"
				required
			/>
		</div>

		<ul class="results">
			{#each matches as exercise (exercise.id)}
				<li>
					<button type="button" onclick={() => add(exercise.id)}>
						<span>{exercise.name}</span>
						<span class="muted">{targetText(exercise)}</span>
					</button>
				</li>
			{:else}
				<li class="muted">No other exercises match.</li>
			{/each}
		</ul>

		{#if query.trim()}
			<div class="create-row">
				<div class="field">
					<label for="new-sets">Sets</label>
					<input id="new-sets" name="sets" type="number" min="1" max="20" value="3" required />
				</div>
				<div class="field">
					<label for="new-min">Min</label>
					<input id="new-min" name="rep_min" type="number" min="1" value="8" required />
				</div>
				<div class="field">
					<label for="new-max">Max</label>
					<input id="new-max" name="rep_max" type="number" min="1" value="12" required />
				</div>
				<div class="field">
					<label for="new-unit">Unit</label>
					<select id="new-unit" name="rep_unit">
						<option value="reps">Reps</option>
						<option value="sec">Seconds</option>
					</select>
				</div>
			</div>
			<button class="btn" type="submit">Create "{query.trim()}"</button>
		{/if}
		{#if createError}
			<p class="error" role="alert">{createError}</p>
		{/if}
	</form>
</dialog>

<style>
	.muted {
		color: var(--color-text-muted);
	}

	.log-form {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	h2 {
		font-size: 1.25rem;
		overflow-wrap: anywhere;
	}

	.card-actions {
		display: flex;
		gap: 0.5rem;
		margin-bottom: 0.75rem;
	}

	.notice {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		font-size: 0.9rem;
		padding: 0.6rem 1rem;
	}

	dialog {
		width: min(32rem, calc(100vw - 2rem));
		max-height: 85dvh;
		background: var(--color-surface);
		color: var(--color-text);
		border: 1px solid var(--color-border);
		border-radius: var(--radius);
		padding: 1rem;
	}

	dialog::backdrop {
		background: rgba(0, 0, 0, 0.6);
	}

	.dialog-head {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 0.75rem;
	}

	.dialog-head h2 {
		margin: 0;
	}

	.results {
		list-style: none;
		margin: 0 0 1rem;
		padding: 0;
		max-height: 40dvh;
		overflow-y: auto;
	}

	.results button {
		display: flex;
		justify-content: space-between;
		gap: 0.75rem;
		width: 100%;
		text-align: left;
		background: none;
		border: none;
		border-top: 1px solid var(--color-border);
		padding: 0.75rem 0.25rem;
		cursor: pointer;
	}

	.results .muted {
		font-size: 0.85rem;
		flex-shrink: 0;
	}

	.create-row {
		display: grid;
		grid-template-columns: repeat(3, 1fr) 1.6fr;
		gap: 0.5rem;
	}

	.create-row input,
	.create-row select {
		width: 100%;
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
		background: var(--color-input);
		border: 1px solid var(--color-border-strong);
		border-radius: 8px;
		padding: 0.6rem;
		font-size: 1rem;
		width: 100%;
		min-width: 0;
	}

	textarea {
		background: var(--color-input);
		border: 1px solid var(--color-border-strong);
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
