<script lang="ts">
	import favicon from '$lib/assets/favicon.svg';
	import '$lib/app.css';
	import { page } from '$app/state';
	import NavIcon from '$lib/components/NavIcon.svelte';

	let { children } = $props();

	const navItems = [
		{ href: '/', label: 'Dashboard', icon: 'home' },
		{ href: '/log', label: 'Log', icon: 'plus' },
		{ href: '/plan', label: 'Plan', icon: 'list' },
		{ href: '/history', label: 'History', icon: 'clock' },
		{ href: '/progress', label: 'Progress', icon: 'chart' }
	] as const;

	function isActive(href: string) {
		if (href === '/') return page.url.pathname === '/';
		return page.url.pathname.startsWith(href);
	}
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
</svelte:head>

<div class="app-shell">
	<nav class="side-nav">
		<div class="brand">🏋️ Gym Tracker</div>
		{#each navItems as item (item.href)}
			<a href={item.href} class="nav-link" class:active={isActive(item.href)}>
				<NavIcon name={item.icon} />
				<span>{item.label}</span>
			</a>
		{/each}
	</nav>

	<main class="content">
		{@render children()}
	</main>

	<nav class="bottom-nav">
		{#each navItems as item (item.href)}
			<a href={item.href} class="bottom-link" class:active={isActive(item.href)}>
				<NavIcon name={item.icon} />
				<span>{item.label}</span>
			</a>
		{/each}
	</nav>
</div>

<style>
	.app-shell {
		display: flex;
		min-height: 100vh;
	}

	.content {
		flex: 1;
		min-width: 0;
		padding: 1rem 1rem calc(var(--nav-height) + 1.5rem) 1rem;
		max-width: 720px;
		margin: 0 auto;
		width: 100%;
	}

	.side-nav {
		display: none;
	}

	.bottom-nav {
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		height: var(--nav-height);
		display: flex;
		background: var(--color-surface);
		border-top: 1px solid var(--color-border);
		padding-bottom: env(safe-area-inset-bottom);
		z-index: 10;
	}

	.bottom-link {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.15rem;
		font-size: 0.7rem;
		text-decoration: none;
		color: var(--color-text-muted);
	}

	.bottom-link.active {
		color: var(--color-primary);
	}

	@media (min-width: 720px) {
		.content {
			padding: 2rem 2rem 2rem 2rem;
			max-width: 900px;
		}

		.bottom-nav {
			display: none;
		}

		.side-nav {
			display: flex;
			flex-direction: column;
			width: 220px;
			flex-shrink: 0;
			background: var(--color-surface);
			border-right: 1px solid var(--color-border);
			padding: 1.5rem 1rem;
			gap: 0.25rem;
			position: sticky;
			top: 0;
			height: 100vh;
		}

		.brand {
			font-weight: 700;
			font-size: 1.1rem;
			margin-bottom: 1.5rem;
			padding: 0 0.5rem;
		}

		.nav-link {
			display: flex;
			align-items: center;
			gap: 0.6rem;
			padding: 0.6rem 0.5rem;
			border-radius: 8px;
			text-decoration: none;
			color: var(--color-text-muted);
			font-size: 0.95rem;
		}

		.nav-link.active {
			background: color-mix(in srgb, var(--color-primary) 12%, transparent);
			color: var(--color-primary);
		}
	}
</style>
