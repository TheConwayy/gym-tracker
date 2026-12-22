<script lang="ts">
	import DayTabs from '$lib/components/DayTabs.svelte';
	import LogForm from './LogForm.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<svelte:head>
	<title>Log Workout — Gym Tracker</title>
</svelte:head>

<h1>Log Workout</h1>

<DayTabs base="/log" active={data.dayType} />
<p class="day-label">Day {data.dayType} — {data.label}</p>

{#key data.dayType}
	<LogForm
		dayType={data.dayType}
		plannedIds={data.plannedIds}
		library={data.library}
		today={data.today}
		error={form && 'error' in form ? form.error : undefined}
	/>
{/key}

<style>
	.day-label {
		margin: 0.5rem 0 1rem;
		font-size: 0.9rem;
		color: var(--color-text-muted);
	}
</style>
