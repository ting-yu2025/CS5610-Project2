<script lang="ts">
	import type { Board, Direction } from '@ting-yu/arcade-core';
	import { onMount } from 'svelte';
	import { canMove, hasMoves, move, spawn, scoreGained } from '@ting-yu/arcade-core';
	import ScorePanel from '#lib/components/ScorePanel.svelte';
	import GameStatus from '#lib/components/GameStatus.svelte';
	import GameBoard from '#lib/components/GameBoard.svelte';
	import { highScoreState } from '#lib/state/highScore.svelte.ts';

	let board = $state<Board>([
		[0, 0, 0, 0],
		[0, 0, 0, 0],
		[0, 0, 0, 0],
		[0, 0, 0, 0]
	]);

	let score = $state(0);
	let gameOver = $state(false);
	let won = $derived(board.flat().includes(2048));
	let continuePlaying = $state(false);
	let seedInput = $state<number | undefined>(undefined);
	let rngState = 0;

	const RNG_MULTIPLIER = 1664525;
	const RNG_INCREMENT = 1013904223;
	const RNG_RANGE = 2 ** 32;

	function seededRandom(): number {
		rngState = (RNG_MULTIPLIER * rngState + RNG_INCREMENT) % RNG_RANGE;
		return rngState / RNG_RANGE;
	}

	function handleNewGame(event: SubmitEvent) {
		event.preventDefault();
		startGame();
	}

	function startGame() {
		rngState = seedInput ?? Math.floor(Math.random() * RNG_RANGE);

		board = [
			[0, 0, 0, 0],
			[0, 0, 0, 0],
			[0, 0, 0, 0],
			[0, 0, 0, 0]
		];
		score = 0;
		gameOver = false;
		continuePlaying = false;
		board = spawn(board, seededRandom);
		board = spawn(board, seededRandom);
		saveGame();
	}

	function continueGame() {
		continuePlaying = true;
		saveGame();
	}

	function saveGame() {
		localStorage.setItem(
			'2048-game',
			JSON.stringify({ board, score, continuePlaying, seedInput, rngState })
		);
	}

	onMount(() => {
		const savedGame = localStorage.getItem('2048-game');

		if (savedGame === null) {
			startGame();
		} else {
			const game = JSON.parse(savedGame);
			board = game.board;
			score = game.score;
			continuePlaying = game.continuePlaying;
			seedInput = game.seedInput;
			rngState = game.rngState ?? Math.floor(Math.random() * RNG_RANGE);
			gameOver = !hasMoves(board);
		}
	});

	function playMove(direction: Direction) {
		if (won && !continuePlaying) return;
		if (!canMove(board, direction)) return;
		score += scoreGained(board, direction);

		if (score > highScoreState.value) {
			highScoreState.value = score;
			localStorage.setItem('2048-high-score', String(highScoreState.value));
		}

		board = move(board, direction);
		board = spawn(board, seededRandom);

		gameOver = !hasMoves(board);
		saveGame();
	}
</script>

<svelte:head>
	<title>2048 | Ting-Yu's Arcade</title>
</svelte:head>

<main>
	<h1>2048</h1>
	<ScorePanel {score} highScore={highScoreState.value} />

	<form onsubmit={handleNewGame}>
		<label for="seed">Seed (Optional)</label>
		<input id="seed" type="number" min="0" max={RNG_RANGE - 1} step="1" bind:value={seedInput} />
		<button type="submit">New Game</button>
	</form>

	<GameStatus {gameOver} {won} {continuePlaying} onContinue={continueGame} />

	<GameBoard {board} onMove={playMove} canPlay={!gameOver && (!won || continuePlaying)} />
</main>
