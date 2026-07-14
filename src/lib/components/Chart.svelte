<script lang="ts">
	import Chart from 'chart.js/auto';
	import type { ChartConfiguration } from 'chart.js';

	let { config, height = 220 }: { config: ChartConfiguration; height?: number } = $props();

	let canvas = $state<HTMLCanvasElement>();

	$effect(() => {
		if (!canvas) return;

		const merged: ChartConfiguration = {
			...config,
			options: {
				...config.options,
				responsive: true,
				maintainAspectRatio: false,
				interaction: { mode: 'index', intersect: false, ...config.options?.interaction },
				plugins: { ...config.options?.plugins }
			}
		};

		const chart = new Chart(canvas, merged);
		return () => chart.destroy();
	});
</script>

<div class="chart-wrap" style:height="{height}px">
	<canvas bind:this={canvas}></canvas>
</div>

<style>
	.chart-wrap {
		position: relative;
		width: 100%;
	}
</style>
