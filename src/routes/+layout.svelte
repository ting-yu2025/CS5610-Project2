<script lang="ts">
	import favicon from '#lib/assets/favicon.svg';
	import '../app.css';
	import { onMount } from 'svelte';
	import { highScoreState } from '#lib/state/highScore.svelte.ts';
	import type { Snippet } from 'svelte';

	let { children, data }: { children: Snippet; data: {
		user: { id: string; email: string; username: string; icon: string | null } | null;
		apiUnavailable?: boolean;
	} } = $props();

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
			<li><a href="/games/battleship/">Battleship</a></li>
			{#if data.user}
				{#if data.user.icon}<li><img src={data.user.icon} alt="" class="user-icon" width="50" height="50" /></li>{/if}
				<li><span>Hi, {data.user.username}</span></li>
				<li><form method="POST" action="/logout"><button type="submit">Log out</button></form></li>
			{:else}
				<li><a href="/login/">Log in</a></li>
				<li><a href="/register/">Register</a></li>
			{/if}
		</ul>
	</nav>
</header>

{#if data.apiUnavailable}
	<p role="alert">Battleship service is temporarily unavailable.</p>
{/if}

{@render children()}
<footer>
	<p>© 2026 Ting-Yu</p>
</footer>
