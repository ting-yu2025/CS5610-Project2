<script lang="ts">
	type Props = {
		gameOver: boolean;
		won: boolean;
		continuePlaying: boolean;
		onContinue: () => void;
	};

	let { gameOver, won, continuePlaying, onContinue }: Props = $props();

	import { fade } from 'svelte/transition';
</script>

<div aria-live="polite">
	{#if gameOver}
		<p transition:fade>Game Over</p>
	{/if}

	{#if won && !continuePlaying}
		<p transition:fade>You win!</p>
		<button type="button" onclick={onContinue}>Continue</button>
	{/if}
</div>
