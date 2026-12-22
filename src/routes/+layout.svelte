<script lang="ts">
	import '@fontsource/barlow/latin-400.css';
	import '@fontsource/barlow/latin-500.css';
	import '@fontsource/barlow/latin-600.css';
	import '@fontsource/barlow-condensed/latin-700.css';
	import '@fontsource/barlow-condensed/latin-800.css';
	import '@fontsource/jetbrains-mono/latin-500.css';
	import '@fontsource/jetbrains-mono/latin-700.css';
	import '$lib/app.css';
	import { page } from '$app/state';
	import Brand from '$lib/components/Brand.svelte';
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

{#if page.route.id === '/unlock'}
	{@render children()}
{:else}
	<header>
		<a href="/" class="home" aria-label="Iron, dashboard"><Brand /></a>
		<nav class="top-nav">
			{#each navItems as item (item.href)}
				<a href={item.href} class:active={isActive(item.href)}>{item.label}</a>
			{/each}
		</nav>
	</header>

	<main>
		{@render children()}
	</main>

	<nav class="bottom-nav">
		{#each navItems as item (item.href)}
			<a href={item.href} class:active={isActive(item.href)}>
				<NavIcon name={item.icon} />
				<span>{item.label}</span>
			</a>
		{/each}
	</nav>
{/if}

<style>
	header {
		position: sticky;
		top: 0;
		z-index: 10;
		display: flex;
		align-items: center;
		gap: 1.5rem;
		padding: 0.75rem 1rem;
		padding-top: max(0.75rem, env(safe-area-inset-top));
		background: rgba(11, 11, 12, 0.88);
		backdrop-filter: blur(10px);
		border-bottom: 1px solid var(--color-border);
	}

	.home {
		text-decoration: none;
	}

	main {
		max-width: 900px;
		margin: 0 auto;
		padding: 1rem 1rem calc(var(--nav-height) + 1.5rem);
	}

	nav a {
		font-family: var(--font-display);
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		text-decoration: none;
		color: var(--color-text-muted);
	}

	.top-nav {
		display: none;
	}

	.bottom-nav {
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		height: var(--nav-height);
		padding-bottom: env(safe-area-inset-bottom);
		display: flex;
		background: var(--color-surface);
		border-top: 1px solid var(--color-border);
		z-index: 10;
	}

	.bottom-nav a {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.15rem;
		font-size: 0.75rem;
	}

	.bottom-nav a.active {
		color: var(--color-primary);
	}

	@media (min-width: 720px) {
		header {
			padding-inline: 1.5rem;
		}

		main {
			padding: 1.5rem 1.5rem 3rem;
		}

		.top-nav {
			display: flex;
			gap: 0.25rem;
		}

		.top-nav a {
			padding: 0.4rem 0.6rem;
		}

		.top-nav a:hover {
			color: var(--color-text);
		}

		.top-nav a.active {
			color: var(--color-text);
			box-shadow: inset 0 -2px 0 var(--color-primary);
		}

		.bottom-nav {
			display: none;
		}
	}
</style>
