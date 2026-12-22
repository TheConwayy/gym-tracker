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
		border-radius: 8px;
		text-decoration: none;
		font-family: var(--font-display);
		font-weight: 700;
		font-size: 1rem;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		border: 1px solid var(--color-border);
		color: var(--color-text-muted);
	}

	.day-tab.active.badge-a {
		background: var(--color-accent-a);
		color: var(--color-bg);
		border-color: var(--color-accent-a);
	}
	.day-tab.active.badge-b {
		background: var(--color-accent-b);
		color: var(--color-bg);
		border-color: var(--color-accent-b);
	}
	.day-tab.active.badge-c {
		background: var(--color-accent-c);
		color: var(--color-bg);
		border-color: var(--color-accent-c);
	}
</style>
