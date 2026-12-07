<script lang="ts">
	import { highScoreState } from '#lib/state/highScore.svelte.ts';
</script>

<svelte:head>
	<title>Home | Ting-Yu's Arcade</title>
</svelte:head>

<main>
	<h1>Welcome to Ting-Yu's Arcade</h1>

	<p>A growing collection of games and interactive web projects.</p>

	<p>Your best 2048 score: {highScoreState.value}</p>
	<a href="/game/">Play Crossword</a>
	<p><a href="/games/dice/">Play live Liar's Dice</a></p>
</main>
