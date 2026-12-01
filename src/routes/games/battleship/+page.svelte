<script>
	import { enhance } from '$app/forms';
	let { data, form } = $props();
	let busy = $state(false);
</script>

<main>
	<h1>Battleship</h1>
	<p>Play against another person. Refresh a game page to see your opponent's latest move.</p>
	{#if data.loadError}<p role="alert">{data.loadError}</p>{/if}
	{#if form?.message}<p role="alert">{form.message}</p>{/if}
	<form method="POST" action="?/create" use:enhance={() => { busy = true; return async ({ update }) => { await update(); busy = false; }; }}>
		<button type="submit" disabled={busy}>{busy ? 'Creating…' : 'Create a game'}</button>
	</form>

	<section>
		<h2>Your games</h2>
		{#if data.mine.length === 0}
			<p>You have no games yet.</p>
		{:else}
			<ul class="game-list">
				{#each data.mine as game}
					<li><a href={`/games/battleship/${game.id}`}>Game with {game.opponentUsername || 'waiting for a player'} — {game.status}</a></li>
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
</main>
