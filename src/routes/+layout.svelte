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

<header class="site-header">
	<a class="site-brand" href="/">Ting-Yu's Arcade</a>
	<div class="site-account">
		{#if data.user}
			<div class="account-chip">
				{#if data.user.icon}
					<img src={data.user.icon} alt="" class="user-icon" width="50" height="50" />
				{:else}
					<span class="account-initial" aria-hidden="true">{data.user.username.charAt(0).toUpperCase()}</span>
				{/if}
				<span class="account-name"><small>Signed in as</small><strong title={data.user.username}>{data.user.username}</strong></span>
			</div>
			<form method="POST" action="/logout"><button type="submit">Log out</button></form>
		{:else}
			<a href="/login/">Log in</a>
			<a href="/register/">Register</a>
		{/if}
	</div>
	<nav aria-label="Primary navigation">
		<ul>
			<li><a href="/">Home</a></li>
			<li><a href="/game/">Game</a></li>
			<li><a href="/about/">About</a></li>
			<li><a href="/contact/">Contact</a></li>
			<li><a href="/2048/">2048</a></li>
			<li><a href="/games/battleship/">Battleship</a></li>
				<li><a href="/games/dice/">Liar's Dice</a></li>
				<li><a href="/high-score/">High scores</a></li>
				<li><a href="/chat/">Chat</a></li>
		</ul>
	</nav>
</header>

{#if data.apiUnavailable}
	<p role="alert">Arcade service is temporarily unavailable.</p>
{/if}

{@render children()}
<footer>
	<p>© 2026 Ting-Yu</p>
</footer>
