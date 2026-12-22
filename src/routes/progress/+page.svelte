<script lang="ts">
	import Chart from '$lib/components/Chart.svelte';
	import { chartColors, dayColors } from '$lib/chart-theme';
	import { DAYS } from '$lib/rotation';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	function fmtDate(iso: string) {
		return new Date(iso + 'T00:00:00').toLocaleDateString(undefined, {
			month: 'short',
			day: 'numeric'
		});
	}

	function onExerciseChange(e: Event & { currentTarget: HTMLSelectElement }) {
		e.currentTarget.form?.requestSubmit();
	}

	const bodyWeightConfig = $derived.by(() => {
		const c = chartColors();
		return {
			type: 'line' as const,
			data: {
				labels: data.bodyWeight.map((w) => fmtDate(w.logged_at)),
				datasets: [
					{
						data: data.bodyWeight.map((w) => w.weight_lbs),
						borderColor: c.accent,
						backgroundColor: c.accent + '1a',
						fill: true,
						borderWidth: 2,
						pointRadius: 3,
						pointBackgroundColor: c.accent,
						tension: 0.25
					}
				]
			},
			options: {
				plugins: { legend: { display: false } },
				scales: {
					x: { grid: { display: false }, ticks: { color: c.muted, maxTicksLimit: 6 } },
					y: { grid: { color: c.grid }, ticks: { color: c.muted } }
				}
			}
		};
	});

	const volumeConfig = $derived.by(() => {
		const c = chartColors();
		return {
			type: 'bar' as const,
			data: {
				labels: data.volume.map((v) => fmtDate(v.date)),
				datasets: [
					{
						data: data.volume.map((v) => v.volume),
						backgroundColor: data.volume.map((v) => c[dayColors[v.day_type]]),
						borderRadius: 4,
						maxBarThickness: 24
					}
				]
			},
			options: {
				plugins: { legend: { display: false } },
				scales: {
					x: { grid: { display: false }, ticks: { color: c.muted, maxTicksLimit: 8 } },
					y: { grid: { color: c.grid }, ticks: { color: c.muted } }
				}
			}
		};
	});

	const exerciseConfig = $derived.by(() => {
		const c = chartColors();
		return {
			type: 'line' as const,
			data: {
				labels: data.exerciseHistory.map((h) => fmtDate(h.date)),
				datasets: [
					{
						data: data.exerciseHistory.map((h) => h.top_weight),
						borderColor: c.accent,
						backgroundColor: c.accent + '1a',
						fill: true,
						borderWidth: 2,
						pointRadius: 3,
						pointBackgroundColor: c.accent,
						tension: 0.25
					}
				]
			},
			options: {
				plugins: { legend: { display: false } },
				scales: {
					x: { grid: { display: false }, ticks: { color: c.muted, maxTicksLimit: 6 } },
					y: { grid: { color: c.grid }, ticks: { color: c.muted } }
				}
			}
		};
	});

	const weeklyConfig = $derived.by(() => {
		const c = chartColors();
		return {
			type: 'bar' as const,
			data: {
				labels: data.weeklyCounts.map((w) => fmtDate(w.week_start)),
				datasets: [
					{
						data: data.weeklyCounts.map((w) => w.count),
						backgroundColor: c.accent,
						borderRadius: 4,
						maxBarThickness: 28
					}
				]
			},
			options: {
				plugins: { legend: { display: false } },
				scales: {
					x: { grid: { display: false }, ticks: { color: c.muted } },
					y: { grid: { color: c.grid }, ticks: { color: c.muted, stepSize: 1 } }
				}
			}
		};
	});

	// An exercise planned on several days is listed once, under its first day.
	const dayGroups = $derived([
		...DAYS.map((day) => ({
			label: `Day ${day}`,
			exercises: data.exercises.filter((e) => e.days[0] === day)
		})),
		{ label: 'Not in plan', exercises: data.exercises.filter((e) => e.days.length === 0) }
	]);
</script>

<svelte:head>
	<title>Progress — Iron</title>
</svelte:head>

<h1>Progress</h1>

<section class="card chart-card">
	<h2>Body Weight</h2>
	{#if data.bodyWeight.length > 1}
		<Chart config={bodyWeightConfig} />
	{:else}
		<p class="muted">Log at least two weigh-ins to see a trend.</p>
	{/if}
</section>

<section class="card chart-card">
	<h2>Volume per Session</h2>
	<p class="muted small">Total weight × reps moved each session.</p>
	{#if data.volume.length > 0}
		<Chart config={volumeConfig} />
		<div class="legend">
			<span class="dot badge-a"></span> Day A
			<span class="dot badge-b"></span> Day B
			<span class="dot badge-c"></span> Day C
		</div>
	{:else}
		<p class="muted">Log a session to see volume trends.</p>
	{/if}
</section>

<section class="card chart-card">
	<h2>Strength Progression</h2>
	<form method="GET" class="exercise-picker">
		<select name="exercise" value={data.selectedExerciseId} onchange={onExerciseChange}>
			{#each dayGroups as group (group.label)}
				{#if group.exercises.length > 0}
					<optgroup label={group.label}>
						{#each group.exercises as ex (ex.id)}
							<option value={ex.id}>{ex.name}</option>
						{/each}
					</optgroup>
				{/if}
			{/each}
		</select>
	</form>
	{#if data.exerciseHistory.length > 1}
		<Chart config={exerciseConfig} />
	{:else}
		<p class="muted">Log this exercise at least twice to see a trend.</p>
	{/if}
</section>

<section class="card chart-card">
	<h2>Weekly Consistency</h2>
	<p class="muted small">Target: 2–3 sessions/week.</p>
	{#if data.weeklyCounts.length > 0}
		<Chart config={weeklyConfig} height={180} />
	{:else}
		<p class="muted">No sessions yet.</p>
	{/if}
</section>

<style>
	.muted {
		color: var(--color-text-muted);
	}

	.small {
		font-size: 0.85rem;
	}

	.chart-card {
		margin-bottom: 1rem;
	}

	.chart-card h2 {
		font-size: 1.25rem;
	}

	.exercise-picker select {
		width: 100%;
		background: var(--color-input);
		border: 1px solid var(--color-border-strong);
		border-radius: 8px;
		padding: 0.6rem;
		font-size: 1rem;
		margin-bottom: 0.75rem;
	}

	.legend {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		font-size: 0.8rem;
		color: var(--color-text-muted);
		margin-top: 0.6rem;
		flex-wrap: wrap;
	}

	.dot {
		width: 10px;
		height: 10px;
		border-radius: 50%;
		display: inline-block;
		margin-right: 0.2rem;
	}

	.dot.badge-a {
		background: var(--color-accent-a);
	}
	.dot.badge-b {
		background: var(--color-accent-b);
	}
	.dot.badge-c {
		background: var(--color-accent-c);
	}
</style>
