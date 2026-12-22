<script lang="ts">
	import { demoHref } from '$lib/exercise';

	let { exercise }: { exercise: { name: string; demo_url: string | null } } = $props();
</script>

<a
	class="btn btn-secondary btn-small"
	href={demoHref(exercise)}
	target="_blank"
	rel="noopener noreferrer"
	aria-label="Watch a demo of {exercise.name}"
>
	▶ Demo
</a>
