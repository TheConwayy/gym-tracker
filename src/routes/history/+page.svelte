<script lang="ts">
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	function fmtDate(iso: string) {
		return new Date(iso + 'T00:00:00').toLocaleDateString(undefined, {
			weekday: 'short',
			month: 'short',
			day: 'numeric'
		});
	}
</script>

<svelte:head>
	<title>History — Gym Tracker</title>
</svelte:head>

<h1>History</h1>

{#if data.sessions.length === 0}
	<p class="muted">No sessions logged yet. <a href="/log">Log your first workout</a>.</p>
{:else}
	<ul class="session-list">
		{#each data.sessions as session (session.id)}
			<li>
				<a class="card session-row" href="/history/{session.id}">
					<div>
						<span class="badge badge-{session.day_type.toLowerCase()}">Day {session.day_type}</span>
						<span class="date">{fmtDate(session.performed_at)}</span>
					</div>
					<div class="muted stats">
						{session.set_count} sets · {session.volume.toLocaleString()} lbs volume
					</div>
				</a>
			</li>
		{/each}
	</ul>
{/if}

<style>
	.muted {
		color: var(--color-text-muted);
	}

	.session-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.session-row {
		display: flex;
		justify-content: space-between;
		align-items: center;
		text-decoration: none;
		color: var(--color-text);
		flex-wrap: wrap;
		gap: 0.4rem;
	}

	.date {
		margin-left: 0.6rem;
		font-weight: 600;
	}

	.stats {
		font-size: 0.85rem;
	}
</style>
