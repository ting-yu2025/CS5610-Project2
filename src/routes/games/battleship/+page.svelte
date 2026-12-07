<script lang="ts">
	import { enhance } from '$app/forms';
	let { data, form } = $props();
	let busy = $state(false);
</script>

<svelte:head>
	<title>Battleship games | Ting-Yu's Arcade</title>
</svelte:head>

<main>
	<h1>Battleship</h1>
	<p>Play against another person or challenge the AI. Game pages check for updates every 15 seconds.</p>
	{#if data.loadError}<p role="alert">{data.loadError}</p>{/if}
	{#if form?.message}<p role="alert">{form.message}</p>{/if}
	{#if data.loggedIn}
	<form method="POST" action="?/create" use:enhance={() => { busy = true; return async ({ update }) => { await update(); busy = false; }; }}>
		<button type="submit" name="placementMode" value="random" disabled={busy}>{busy ? 'Creating…' : 'Create a game'}</button>
		<button type="submit" name="placementMode" value="manual" disabled={busy}>{busy ? 'Creating…' : 'Create game with manual placement'}</button>
	</form>

	<section>
		<h2>Your games</h2>
		{#if data.mine.length === 0}
			<p>You have no games yet.</p>
		{:else}
			<ul class="game-list">
				{#each data.mine as game}
						<li>
							{#if game.player1.icon}<img src={game.player1.icon} alt="" class="user-icon" width="50" height="50" />{/if}
							{#if game.player2?.icon}<img src={game.player2.icon} alt="" class="user-icon" width="50" height="50" />{/if}
							<a href={`/games/battleship/${game.id}`}>Game with {game.opponentUsername || 'waiting for a player'} — {game.status}</a>
							{#if game.status === 'waiting'}
								<form method="POST" action="?/ai" use:enhance={() => { busy = true; return async ({ update }) => { await update(); busy = false; }; }}>
									<input type="hidden" name="id" value={game.id} />
									<button type="submit" disabled={busy}>{busy ? 'Starting…' : 'Challenge AI'}</button>
								</form>
							{/if}
						</li>
				{/each}
			</ul>
		{/if}
	</section>

	<section>
		<h2>Open games</h2>
		{#if data.waiting.length === 0}
			<p>No one is waiting right now. Create a game to invite another player.</p>
		{:else}
			<ul class="game-list">
				{#each data.waiting as game}
					<li>
							{#if game.player1.icon}<img src={game.player1.icon} alt="" class="user-icon" width="50" height="50" />{/if}
						<span>{game.player1.username}'s game</span>
						<form method="POST" action="?/join" use:enhance={() => { busy = true; return async ({ update }) => { await update(); busy = false; }; }}>
							<input type="hidden" name="id" value={game.id} />
							<button type="submit" disabled={busy}>{busy ? 'Joining…' : 'Join game'}</button>
						</form>
					</li>
					{/each}
				</ul>
		{/if}
	</section>
	{:else}
		<p><a href="/login">Log in</a> to create or join a game. You can browse completed games below without logging in.</p>
	{/if}

	<section>
		<h2>Completed games</h2>
		{#if data.finished.length === 0}
			<p>No completed games yet.</p>
		{:else}
			<ul class="game-list">
				{#each data.finished as game}
					<li>
						{#if game.player1.icon}<img src={game.player1.icon} alt="" class="user-icon" width="50" height="50" />{/if}
						{#if game.player2?.icon}<img src={game.player2.icon} alt="" class="user-icon" width="50" height="50" />{/if}
						<a href={`/games/battleship/${game.id}`}>{game.player1.username} vs {game.player2?.username || 'unknown'} — winner: {game.winnerId === game.player1.id ? game.player1.username : game.player2?.username || 'unknown'}</a>
						<span>(game {game.id.slice(-6)})</span>
					</li>
				{/each}
			</ul>
		{/if}
	</section>
</main>
