<script lang="ts">
	import favicon from '#lib/assets/favicon.svg';
	import '../app.css';
	import { onMount } from 'svelte';
	import { highScoreState } from '#lib/state/highScore.svelte.ts';
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();

	onMount(() => {
		const savedHighScore = localStorage.getItem('2048-high-score');
		if (savedHighScore !== null) {
			highScoreState.value = Number(savedHighScore);
		}
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<header>
	<p>Ting-Yu's Arcade</p>
	<nav>
		<ul>
			<li><a href="/">Home</a></li>
			<li><a href="/game/">Game</a></li>
			<li><a href="/about/">About</a></li>
			<li><a href="/contact/">Contact</a></li>
			<li><a href="/2048/">2048</a></li>
		</ul>
	</nav>
</header>

{@render children()}
<footer>
	<p>© 2026 Ting-Yu</p>
</footer>
