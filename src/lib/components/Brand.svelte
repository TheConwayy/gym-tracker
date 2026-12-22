<script lang="ts">
	let { big = false }: { big?: boolean } = $props();
</script>

<span class="brand" class:big>
	<!-- Same mark as static/icon.svg: an upright barbell that reads as an "I". -->
	<svg viewBox="12 8 40 48" aria-hidden="true">
		<path
			d="M20 9h24v6H20zM13 18h38v9H13zM28 27h8v10h-8zM13 37h38v9H13zM20 49h24v6H20z"
			fill="currentColor"
		/>
	</svg>
	IRON
</span>

<style>
	.brand {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		font-family: var(--font-display);
		font-weight: 800;
		font-size: 1.5rem;
		line-height: 1;
		letter-spacing: 0.14em;
	}

	svg {
		height: 1.4rem;
		color: var(--color-primary);
	}

	.big {
		font-size: 2.4rem;
	}

	.big svg {
		height: 2.1rem;
	}
</style>
