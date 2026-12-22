<script lang="ts">
	import { DAYS } from '$lib/rotation';
	import type { DayType } from '$lib/types';

	let { base, active }: { base: string; active: DayType } = $props();
</script>

<div class="day-tabs">
	{#each DAYS as d (d)}
		<a
			href="{base}?day={d}"
			class="day-tab badge-{d.toLowerCase()}"
			class:active={d === active}
			aria-current={d === active ? 'page' : undefined}
		>
			Day {d}
		</a>
	{/each}
</div>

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
</style>
