<script lang="ts">
	import { enhance } from '$app/forms';
	import Chart from '$lib/components/Chart.svelte';
	import { chartColors } from '$lib/chart-theme';
	import { DAY_LABELS } from '$lib/rotation';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const today = new Date().toISOString().slice(0, 10);

	function fmtDate(iso: string) {
		return new Date(iso + 'T00:00:00').toLocaleDateString(undefined, {
			month: 'short',
			day: 'numeric'
		});
	}

	const weightChartConfig = $derived.by(() => {
		const c = chartColors();
		return {
			type: 'line' as const,
			data: {
				labels: data.recentWeights.map((w) => fmtDate(w.logged_at)),
				datasets: [
					{
						data: data.recentWeights.map((w) => w.weight_lbs),
						borderColor: c.blue,
						backgroundColor: c.blue + '1a',
						fill: true,
						borderWidth: 2,
						pointRadius: 3,
						pointBackgroundColor: c.blue,
						tension: 0.25
					}
				]
			},
			options: {
				plugins: { legend: { display: false } },
				scales: {
					x: { grid: { display: false }, ticks: { color: c.muted, maxTicksLimit: 5 } },
					y: { grid: { color: c.grid }, ticks: { color: c.muted } }
				}
			}
		};
	});
</script>

<svelte:head>
	<title>Dashboard — Gym Tracker</title>
</svelte:head>

<h1>Dashboard</h1>

<div class="grid">
	<section class="card next-up">
		<span class="badge badge-{data.upcoming.toLowerCase()}">Next Up</span>
		<h2>{DAY_LABELS[data.upcoming]}</h2>
		{#if data.lastSession}
			<p class="muted">
				Last session: Day {data.lastSession.day_type} on {fmtDate(data.lastSession.performed_at)}
			</p>
		{:else}
			<p class="muted">No sessions logged yet — let's get started.</p>
		{/if}
		<a class="btn" href="/log?day={data.upcoming}">Log this workout</a>
	</section>

	<section class="card">
		<h2>This Week</h2>
		<p class="stat">{data.sessionsThisWeek} <span class="muted">/ 2–3 sessions (last 7 days)</span></p>
	</section>

	<section class="card">
		<h2>Body Weight</h2>
		{#if data.latestWeight}
			<p class="stat">{data.latestWeight.weight_lbs} <span class="muted">lbs</span></p>
			<p class="muted small">as of {fmtDate(data.latestWeight.logged_at)}</p>
		{:else}
			<p class="muted">No weigh-ins logged yet.</p>
		{/if}

		{#if data.recentWeights.length > 1}
			<Chart config={weightChartConfig} height={140} />
		{/if}

		<form method="POST" action="?/logWeight" use:enhance class="weight-form">
			<div class="field">
				<label for="weight_lbs">Log weight (lbs)</label>
				<input id="weight_lbs" name="weight_lbs" type="number" step="0.1" min="1" required />
			</div>
			<input type="hidden" name="logged_at" value={today} />
			<button class="btn btn-secondary" type="submit">Add</button>
		</form>
		{#if form?.error}
			<p class="error">{form.error}</p>
		{/if}
	</section>
</div>

<style>
	.grid {
		display: grid;
		gap: 1rem;
		grid-template-columns: 1fr;
	}

	@media (min-width: 640px) {
		.grid {
			grid-template-columns: 1fr 1fr;
		}
		.next-up {
			grid-column: 1 / -1;
		}
	}

	.muted {
		color: var(--color-text-muted);
	}

	.small {
		font-size: 0.85rem;
	}

	.stat {
		font-size: 2rem;
		font-weight: 700;
		margin: 0.25rem 0;
	}

	.next-up .btn {
		margin-top: 0.75rem;
	}

	.weight-form {
		display: flex;
		align-items: flex-end;
		gap: 0.75rem;
		margin-top: 1rem;
	}

	.weight-form .field {
		flex: 1;
		margin-bottom: 0;
	}

	.error {
		color: var(--color-danger);
		font-size: 0.85rem;
		margin-top: 0.5rem;
	}
</style>
