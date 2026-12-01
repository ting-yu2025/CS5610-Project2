<script lang="ts">
	import { enhance } from '$app/forms';
	import { isGameComplete, isValidShot } from '@ting-yu/arcade-core';
	let { data, form } = $props();
	let busy = $state(false);
	type Cell = { ship: string | null; shot: 'hit' | 'miss' | null };

	function mark(cell: Cell, own: boolean, sunkShips: string[] | null) {
		if (cell.shot === 'miss') return '○';
		if (cell.shot === 'hit') return cell.ship && sunkShips?.includes(cell.ship) ? '⚑' : '✕';
		if (own && cell.ship) return '■';
		return '';
	}

	function cellLabel(cell: Cell, x: number, y: number, own: boolean, sunkShips: string[] | null) {
		const coordinate = `${String.fromCharCode(65 + x)}${y + 1}`;
		const state = cell.shot === 'miss' ? 'miss'
			: cell.shot === 'hit' && cell.ship && sunkShips?.includes(cell.ship) ? `sunk ${cell.ship}`
			: cell.shot === 'hit' ? 'hit'
			: own && cell.ship ? `${cell.ship}, not hit`
			: 'untried';
		return `${coordinate}: ${state}`;
	}
</script>

<main>
	<p><a href="/games/battleship/">← All games</a></p>
	<h1>Battleship game</h1>
	{#if data.loadError}
		<p role="alert">{data.loadError} {#if data.loadError === 'Authentication required'}<a href="/login/">Log in</a>{/if}</p>
	{:else if data.game}
		{@const game = data.game}
		<p>Players: {game.player1.username} vs {game.player2?.username || 'waiting for a second player'}</p>
		{#if game.status === 'waiting'}
			<p role="status">Waiting for another player. Refresh to check whether someone joined.</p>
		{:else if game.status === 'finished'}
			<p role="status">{game.yourRole ? (game.winnerId === (game.yourRole === 1 ? game.player1.id : game.player2?.id) ? 'You won!' : 'You lost.') : `Winner: ${game.winnerId === game.player1.id ? game.player1.username : game.player2.username}`}</p>
			{#if game.ownBoard && isGameComplete(game.ownBoard)}<p>All of your ships were sunk.</p>{/if}
		{:else}
			<p role="status">{game.turn === game.yourRole ? 'Your turn.' : 'Opponent’s turn. Refresh later to see their move.'}</p>
		{/if}
		{#if form?.message}<p role="status">{form.message}</p>{/if}
			{#if busy}<p role="status">Firing…</p>{/if}
		<p><a href={`/games/battleship/${game.id}`}>Refresh game</a></p>
		<p class="board-legend">■ ship · ✕ hit · ○ miss · ⚑ sunk ship</p>

		{#if game.ownBoard && game.opponentBoard}
			<div class="boards">
				<section>
					<h2>Your fleet</h2>
					<div class="battle-grid" role="grid" aria-label="Your fleet">
						{#each game.ownBoard as row, y}
							{#each row as cell, x}
								<span class:hit={cell.shot === 'hit'} class:miss={cell.shot === 'miss'} class:ship={cell.ship !== null}
									class:recent={game.lastShot?.targetRole === game.yourRole && game.lastShot.x === x && game.lastShot.y === y}
									role="gridcell" aria-label={cellLabel(cell, x, y, true, game.ownSunkShips)}>{mark(cell, true, game.ownSunkShips)}</span>
							{/each}
						{/each}
					</div>
				</section>
				<section>
					<h2>Enemy waters</h2>
					<form method="POST" action="?/shoot" class="battle-grid" aria-label="Enemy waters" use:enhance={() => { busy = true; return async ({ update }) => { await update(); busy = false; }; }}>
						{#each game.opponentBoard as row, y}
							{#each row as cell, x}
								<button type="submit" name="target" value={`${x},${y}`}
									class:hit={cell.shot === 'hit'} class:miss={cell.shot === 'miss'} class:sunk={cell.ship !== null}
									class:recent={game.lastShot?.targetRole !== game.yourRole && game.lastShot?.x === x && game.lastShot?.y === y}
									aria-label={`Fire at ${cellLabel(cell, x, y, false, game.opponentSunkShips)}`}
									disabled={busy || game.status !== 'active' || game.turn !== game.yourRole || !isValidShot(game.opponentBoard, x, y)}>
									{mark(cell, false, game.opponentSunkShips)}
								</button>
							{/each}
						{/each}
					</form>
				</section>
			</div>
		{:else if game.status === 'finished' && game.boards}
			<div class="boards">
				{#each [1, 2] as player}
					<section>
						<h2>{player === 1 ? game.player1.username : game.player2.username}'s fleet</h2>
						<div class="battle-grid" role="grid" aria-label={`${player === 1 ? game.player1.username : game.player2.username}'s fleet`}>
							{#each game.boards[`player${player}`] as row, y}
								{#each row as cell, x}
									<span class:hit={cell.shot === 'hit'} class:miss={cell.shot === 'miss'} class:ship={cell.ship !== null}
										class:recent={game.lastShot?.targetRole === player && game.lastShot?.x === x && game.lastShot?.y === y}
										role="gridcell" aria-label={cellLabel(cell, x, y, true, null)}>{mark(cell, true, null)}</span>
								{/each}
							{/each}
						</div>
					</section>
				{/each}
			</div>
		{/if}
	{/if}
</main>
