<script lang="ts">
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { onMount } from 'svelte';
	import { FLEET, getSunkShips, isGameComplete, isValidShot } from '@ting-yu/arcade-core';
	import { tick } from 'svelte';
	let { data, form } = $props();
	let busy = $state(false);
	let checking = $state(false);
	let pollError = $state('');
	let selectedShip = $state('carrier');
	let horizontal = $state(true);
	let placeX = $state(0);
	let placeY = $state(0);
	let placementForm = $state<HTMLFormElement>();
	const fleetEntries = Object.entries(FLEET);
	const columns = 'ABCDEFGHIJ'.split('');
	$effect(() => {
		if (data.game?.placementMode === 'manual' && data.game.placedShips?.includes(selectedShip)) {
			selectedShip = Object.keys(FLEET).find((ship) => !data.game.placedShips.includes(ship)) || selectedShip;
		}
	});

	function startDrag(event: DragEvent, ship: string) {
		selectedShip = ship;
		event.dataTransfer?.setData('text/plain', ship);
	}

	async function placeAt(x: number, y: number, ship = selectedShip) {
		selectedShip = ship;
		placeX = x;
		placeY = y;
		await tick();
		placementForm?.requestSubmit();
	}

	async function dropShip(event: DragEvent, x: number, y: number) {
		event.preventDefault();
		const ship = event.dataTransfer?.getData('text/plain') || selectedShip;
		if (Object.hasOwn(FLEET, ship)) await placeAt(x, y, ship);
	}

	onMount(() => {
		let lastSeen = data.game?.updatedAt;
		const timer = setInterval(async () => {
			if (!data.game || data.game.status === 'finished' || busy || checking || document.hidden) return;
			checking = true;
			try {
				const response = await fetch(`/games/battleship/${data.game.id}/state`);
				if (!response.ok) throw new Error('Could not check for game updates.');
				const state = await response.json();
				if (state.updatedAt !== lastSeen) {
					await invalidateAll();
					lastSeen = state.updatedAt;
				}
				pollError = '';
			} catch {
				pollError = 'Automatic updates are unavailable. Refresh this page to see your opponent’s move.';
			} finally {
				checking = false;
			}
		}, 15_000);
		return () => clearInterval(timer);
	});
	type Cell = { ship: string | null; shot: 'hit' | 'miss' | null };
	type RecentShot = { targetRole: number; x: number; y: number };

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

<svelte:head>
	<title>Battleship game | Ting-Yu's Arcade</title>
</svelte:head>

<main class="battleship-page">
	<p><a href="/games/battleship/">← All games</a></p>
	<h1>Battleship game</h1>
	{#if data.loadError}
		<p role="alert">{data.loadError} {#if data.loadError === 'Authentication required'}<a href="/login/">Log in</a>{/if}</p>
	{:else if data.game}
		{@const game = data.game}
		<section class="game-overview" aria-label="Game overview">
			<div class="overview-top">
				<div class="player-icons">
					<span class="player-tag">{#if game.player1.icon}<img src={game.player1.icon} alt="" class="user-icon" width="50" height="50" />{/if}<strong>{game.player1.username}</strong></span>
					<span class="versus">vs</span>
					<span class="player-tag">{#if game.player2?.icon}<img src={game.player2.icon} alt="" class="user-icon" width="50" height="50" />{/if}<strong>{game.player2?.username || 'Waiting for player'}</strong></span>
				</div>
				{#if game.status === 'waiting'}
					<p class="turn-badge" role="status">Waiting for another player. {game.placementMode === 'manual' ? 'You can place your ships now.' : ''} This page checks for updates every 15 seconds.</p>
				{:else if game.status === 'placing'}
					<p class="turn-badge" role="status">{game.placedShips?.length === 5 ? 'Your fleet is ready. Waiting for the other player to place ships.' : 'Place all five ships to begin.'}</p>
				{:else if game.status === 'finished'}
					<p class="turn-badge" role="status">{game.yourRole ? (game.winnerId === (game.yourRole === 1 ? game.player1.id : game.player2?.id) ? 'You won!' : 'You lost.') : `Winner: ${game.winnerId === game.player1.id ? game.player1.username : game.player2.username}`}</p>
				{:else}
					<p class="turn-badge" role="status">{game.turn === game.yourRole ? 'Your turn.' : 'Opponent’s turn. This page checks for updates every 15 seconds.'}</p>
				{/if}
			</div>
			<div class="overview-details">
				{#if form?.message}<p class="game-message" role="status"><span>Last action</span>{form.message}</p>{/if}
				{#if pollError}<p class="game-message" role="status">{pollError}</p>{/if}
				{#if busy}<p class="game-message" role="status">Firing…</p>{/if}
				{#if game.status === 'finished'}
					<p class="game-message">This game is finished. To start a new game, use All games above.</p>
					{#if game.ownBoard && isGameComplete(game.ownBoard)}<p class="game-message">All of your ships were sunk.</p>{/if}
				{/if}
				<div class="board-legend" aria-label="Board symbols">
					<span class="legend-ship"><b aria-hidden="true">■</b> ship</span><span class="legend-hit"><b aria-hidden="true">✕</b> hit</span>
					<span class="legend-miss"><b aria-hidden="true">○</b> miss</span><span class="legend-sunk"><b aria-hidden="true">⚑</b> sunk ship</span>
				</div>
			</div>
		</section>
		{#if game.placementMode === 'manual' && game.yourRole && ['waiting', 'placing'].includes(game.status) && game.placedShips?.length < 5}
			<section class="placement-area" aria-label="Place your ships">
				<h2>Place your fleet</h2>
				<p>Drag a ship onto an empty square. Select a ship and click a square to place it with a keyboard or touch screen.</p>
				<form method="POST" action="?/place" bind:this={placementForm}
					use:enhance={() => { busy = true; return async ({ update }) => { await update(); busy = false; }; }}>
					<div class="ship-palette" aria-label="Ships to place">
						{#each fleetEntries as [ship, length]}
							{#if !game.placedShips.includes(ship)}
								<button type="button" draggable="true" ondragstart={(event) => startDrag(event, ship)}
									aria-pressed={selectedShip === ship} onclick={() => selectedShip = ship}>{ship} ({length})</button>
							{/if}
						{/each}
					</div>
					<label>Direction <select name="horizontal" bind:value={horizontal}>
						<option value={true}>Horizontal</option><option value={false}>Vertical</option>
					</select></label>
					<input type="hidden" name="ship" value={selectedShip} />
					<input type="hidden" name="x" value={placeX} />
					<input type="hidden" name="y" value={placeY} />
					<div class="battle-grid placement-grid" role="grid" aria-label="Your placement board">
						<span class="coordinate-label" aria-hidden="true"></span>
						{#each columns as column}<span class="coordinate-label" aria-hidden="true">{column}</span>{/each}
						{#each game.ownBoard as row, y}
							<span class="coordinate-label" aria-hidden="true">{y + 1}</span>
							{#each row as cell, x}
								<button type="button" class:ship={cell.ship !== null} disabled={busy || cell.ship !== null}
									aria-label={`${String.fromCharCode(65 + x)}${y + 1}: ${cell.ship || 'empty'}. Place ${selectedShip}`}
									ondragover={(event) => event.preventDefault()} ondrop={(event) => dropShip(event, x, y)}
									onclick={() => placeAt(x, y)}>{cell.ship ? '■' : ''}</button>
							{/each}
						{/each}
					</div>
				</form>
			</section>
		{/if}

		{#if game.ownBoard && game.opponentBoard}
			<div class="boards">
				<section>
					<h2>Your fleet</h2>
					<div class="battle-grid" role="grid" aria-label="Your fleet">
						<span class="coordinate-label" aria-hidden="true"></span>
						{#each columns as column}<span class="coordinate-label" aria-hidden="true">{column}</span>{/each}
						{#each game.ownBoard as row, y}
							<span class="coordinate-label" aria-hidden="true">{y + 1}</span>
							{#each row as cell, x}
								<span class:hit={cell.shot === 'hit'} class:miss={cell.shot === 'miss'} class:ship={cell.ship !== null}
									class:sunk={cell.shot === 'hit' && cell.ship !== null && game.ownSunkShips?.includes(cell.ship)}
									class:recent={game.recentShots?.some((shot: RecentShot) => shot.targetRole === game.yourRole && shot.x === x && shot.y === y)}
									role="gridcell" aria-label={cellLabel(cell, x, y, true, game.ownSunkShips)}>{mark(cell, true, game.ownSunkShips)}</span>
							{/each}
						{/each}
					</div>
				</section>
				<section>
					<h2>Enemy waters</h2>
					<form method="POST" action="?/shoot" class="battle-grid" aria-label="Enemy waters" use:enhance={() => { busy = true; return async ({ update }) => { await update(); busy = false; }; }}>
						<span class="coordinate-label" aria-hidden="true"></span>
						{#each columns as column}<span class="coordinate-label" aria-hidden="true">{column}</span>{/each}
						{#each game.opponentBoard as row, y}
							<span class="coordinate-label" aria-hidden="true">{y + 1}</span>
							{#each row as cell, x}
								<button type="submit" name="target" value={`${x},${y}`}
									class:hit={cell.shot === 'hit'} class:miss={cell.shot === 'miss'} class:sunk={cell.ship !== null}
									class:recent={game.recentShots?.some((shot: RecentShot) => shot.targetRole !== game.yourRole && shot.x === x && shot.y === y)}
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
					{@const sunkShips = getSunkShips(game.boards[`player${player}`])}
					<section>
						<h2>{player === 1 ? game.player1.username : game.player2.username}'s fleet</h2>
						<div class="battle-grid" role="grid" aria-label={`${player === 1 ? game.player1.username : game.player2.username}'s fleet`}>
							<span class="coordinate-label" aria-hidden="true"></span>
							{#each columns as column}<span class="coordinate-label" aria-hidden="true">{column}</span>{/each}
							{#each game.boards[`player${player}`] as row, y}
								<span class="coordinate-label" aria-hidden="true">{y + 1}</span>
								{#each row as cell, x}
									<span class:hit={cell.shot === 'hit'} class:miss={cell.shot === 'miss'} class:ship={cell.ship !== null}
										class:sunk={cell.shot === 'hit' && cell.ship !== null && sunkShips.includes(cell.ship)}
										class:recent={game.lastShot?.targetRole === player && game.lastShot?.x === x && game.lastShot?.y === y}
										role="gridcell" aria-label={cellLabel(cell, x, y, true, sunkShips)}>{mark(cell, true, sunkShips)}</span>
								{/each}
							{/each}
						</div>
					</section>
				{/each}
			</div>
		{/if}
	{/if}
</main>
