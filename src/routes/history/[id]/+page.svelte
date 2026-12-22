<script lang="ts">
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	function fmtDate(iso: string) {
		return new Date(iso + 'T00:00:00').toLocaleDateString(undefined, {
			weekday: 'long',
			month: 'long',
			day: 'numeric',
			year: 'numeric'
		});
	}
</script>

<svelte:head>
	<title>Session Detail — Iron</title>
</svelte:head>

<a href="/history" class="back-link">&larr; History</a>

<h1>
	<span class="badge badge-{data.session.day_type.toLowerCase()}">Day {data.session.day_type}</span>
</h1>
<p class="muted">{fmtDate(data.session.performed_at)}</p>

{#if data.session.notes}
	<p class="notes">{data.session.notes}</p>
{/if}

<div class="exercise-list">
	{#each data.exercises as ex (ex.name)}
		<section class="card">
			<h2>{ex.name}</h2>
			<table>
				<thead>
					<tr>
						<th>Set</th>
						<th>Weight</th>
						<th>Reps</th>
					</tr>
				</thead>
				<tbody>
					{#each ex.sets as set (set.id)}
						<tr>
							<td>{set.set_number}</td>
							<td>{set.weight_lbs} lbs</td>
							<td>{set.reps}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</section>
	{/each}
</div>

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
	}

	.notes {
		font-style: italic;
		margin-bottom: 1rem;
	}

	.exercise-list {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	h2 {
		font-size: 1.25rem;
	}

	table {
		width: 100%;
		border-collapse: collapse;
		font-family: var(--font-mono);
		font-variant-numeric: tabular-nums;
	}

	th {
		text-align: left;
		font-family: var(--font-body);
		font-size: 0.75rem;
		color: var(--color-text-muted);
		font-weight: 600;
		padding-bottom: 0.4rem;
		border-bottom: 1px solid var(--color-border);
	}

	td {
		padding: 0.4rem 0;
		border-bottom: 1px solid var(--color-border);
	}

	tr:last-child td {
		border-bottom: none;
	}
</style>
