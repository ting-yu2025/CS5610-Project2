<script lang="ts">
	type Props = { score: number; highScore: number };
	let { score, highScore }: Props = $props();
</script>

<div class="score-panel">
	<p aria-live="polite">Score: {score}</p>
	<p>High Score: {highScore}</p>
</div>

<style>
	.score-panel {
		display: flex;
		gap: 1rem;
		flex-wrap: wrap;
	}
</style>
