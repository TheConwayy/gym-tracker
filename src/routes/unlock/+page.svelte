<script lang="ts">
	import { enhance } from '$app/forms';
	import Brand from '$lib/components/Brand.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let checking = $state(false);
</script>

<svelte:head>
	<title>Unlock — Iron</title>
</svelte:head>

<div class="lock">
	<form
		method="POST"
		class="card"
		use:enhance={() => {
			checking = true;
			return async ({ update }) => {
				await update();
				checking = false;
			};
		}}
	>
		<h1><Brand big /></h1>
		{#if data.configured}
			<p>Enter your passcode. This device stays unlocked afterwards.</p>
			{#if form?.error}<p class="alert" role="alert">{form.error}</p>{/if}
			<div class="field">
				<label for="passcode">Passcode</label>
				<input
					id="passcode"
					name="passcode"
					type="password"
					autocomplete="current-password"
					required
				/>
			</div>
			<button class="btn" type="submit" disabled={checking}>
				{checking ? 'Checking…' : 'Unlock'}
			</button>
		{:else}
			<p class="alert">
				APP_PASSCODE isn't set. Add it in Netlify's environment variables, then trigger a new
				deploy.
			</p>
		{/if}
	</form>
</div>

<style>
	.lock {
		min-height: 100dvh;
		display: grid;
		place-items: center;
		padding: 1rem;
	}

	form {
		width: 100%;
		max-width: 400px;
	}

	p {
		color: var(--color-text-muted);
	}

	.alert {
		border: 1px solid #5a2228;
		background: #1d0f11;
		color: #ffb3ba;
		border-radius: 8px;
		padding: 0.6rem 0.75rem;
		font-size: 0.9rem;
	}

	.btn {
		width: 100%;
	}
</style>
