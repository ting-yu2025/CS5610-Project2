<script lang="ts">
	import type { Board, Direction } from '@ting-yu/arcade-core';
	import { canMove } from '@ting-yu/arcade-core';

	type Props = {
		board: Board;
		onMove: (direction: Direction) => void;
		canPlay: boolean;
	};

	type MovingTile = {
		value: number;
		fromRow: number;
		fromCol: number;
		toRow: number;
		toCol: number;
	};

	let { board, onMove, canPlay }: Props = $props();
	let movingTiles = $state<MovingTile[]>([]);
	let sliding = $state(false);
	const SLIDE_DURATION_MS = 160;
	let boardElement: HTMLDivElement | undefined;

	function positionFor(direction: Direction, lineIndex: number, offset: number) {
		const lastIndex = board.length - 1;

		if (direction === 'left') return { row: lineIndex, col: offset };
		if (direction === 'right') return { row: lineIndex, col: lastIndex - offset };
		if (direction === 'up') return { row: offset, col: lineIndex };
		return { row: lastIndex - offset, col: lineIndex };
	}

	function tilesInLine(direction: Direction, lineIndex: number) {
		const tiles: { value: number; row: number; col: number }[] = [];

		for (let offset = 0; offset < board.length; offset++) {
			const { row, col } = positionFor(direction, lineIndex, offset);
			const value = board[row][col];

			if (value !== 0) {
				tiles.push({ value, row, col });
			}
		}

		return tiles;
	}

	function motionsInLine(direction: Direction, lineIndex: number): MovingTile[] {
		const tiles = tilesInLine(direction, lineIndex);
		const motions: MovingTile[] = [];
		let targetOffset = 0;

		for (let i = 0; i < tiles.length; i++) {
			const tile = tiles[i];
			const target = positionFor(direction, lineIndex, targetOffset);

			motions.push({
				value: tile.value,
				fromRow: tile.row,
				fromCol: tile.col,
				toRow: target.row,
				toCol: target.col
			});

			const nextTile = tiles[i + 1];

			if (nextTile !== undefined && nextTile.value === tile.value) {
				motions.push({
					value: nextTile.value,
					fromRow: nextTile.row,
					fromCol: nextTile.col,
					toRow: target.row,
					toCol: target.col
				});

				i++;
			}

			targetOffset++;
		}

		return motions;
	}

	function motionsForBoard(direction: Direction): MovingTile[] {
		const motions: MovingTile[] = [];

		for (let lineIndex = 0; lineIndex < board.length; lineIndex++) {
			motions.push(...motionsInLine(direction, lineIndex));
		}

		return motions;
	}

	function cellSteps() {
		if (boardElement === undefined) return { x: 0, y: 0 };

		const cells = boardElement.querySelectorAll<HTMLElement>('.tile');
		if (cells.length <= board.length) return { x: 0, y: 0 };

		const first = cells[0].getBoundingClientRect();
		const right = cells[1].getBoundingClientRect();
		const below = cells[board.length].getBoundingClientRect();

		return {
			x: right.left - first.left,
			y: below.top - first.top
		};
	}

	function pixelMovement(motion: MovingTile, steps: { x: number; y: number }) {
		return {
			x: (motion.toCol - motion.fromCol) * steps.x,
			y: (motion.toRow - motion.fromRow) * steps.y
		};
	}

	function animateTile(motion: MovingTile, steps: { x: number; y: number }): Animation | undefined {
		if (boardElement === undefined) return undefined;

		const cellIndex = motion.fromRow * board.length + motion.fromCol;
		const cell = boardElement.querySelectorAll<HTMLElement>('.tile')[cellIndex];
		if (cell === undefined) return undefined;

		const { x, y } = pixelMovement(motion, steps);
		if (x === 0 && y === 0) return undefined;

		return cell.animate(
			[{ transform: 'translate(0px, 0px)' }, { transform: `translate(${x}px, ${y}px)` }],
			{ duration: SLIDE_DURATION_MS, easing: 'ease-in-out' }
		);
	}

	async function animateBoard(direction: Direction): Promise<void> {
		movingTiles = motionsForBoard(direction);
		const steps = cellSteps();
		const animations: Animation[] = [];

		for (const motion of movingTiles) {
			const animation = animateTile(motion, steps);
			if (animation !== undefined) {
				animations.push(animation);
			}
		}

		await Promise.all(animations.map((animation) => animation.finished));
	}

	async function requestMove(direction: Direction): Promise<void> {
		if (sliding || !canPlay || !canMove(board, direction)) return;

		sliding = true;
		try {
			await animateBoard(direction);
			onMove(direction);
		} finally {
			movingTiles = [];
			sliding = false;
		}
	}

	let pointerStartX = 0;
	let pointerStartY = 0;

	function handlePointerDown(event: PointerEvent) {
		pointerStartX = event.clientX;
		pointerStartY = event.clientY;
	}

	function handlePointerUp(event: PointerEvent) {
		const dx = event.clientX - pointerStartX;
		const dy = event.clientY - pointerStartY;

		if (Math.abs(dx) < 30 && Math.abs(dy) < 30) return;

		if (Math.abs(dx) > Math.abs(dy)) {
			requestMove(dx > 0 ? 'right' : 'left');
		} else {
			requestMove(dy > 0 ? 'down' : 'up');
		}
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.target instanceof HTMLInputElement) return;
		let direction: Direction;

		if (event.key === 'ArrowLeft') direction = 'left';
		else if (event.key === 'ArrowRight') direction = 'right';
		else if (event.key === 'ArrowUp') direction = 'up';
		else if (event.key === 'ArrowDown') direction = 'down';
		else return;

		event.preventDefault();
		requestMove(direction);
	}

	function tileColor(value: number): string | undefined {
		if (value === 0) return undefined;

		const level = Math.log2(value);
		const hue = (level - 1) * 30;
		return `hsl(${hue} 75% 75%)`;
	}
</script>

<svelte:window onkeydown={handleKeydown} />

<div
	class="board"
	role="group"
	aria-label="2048 game board"
	onpointerdown={handlePointerDown}
	onpointerup={handlePointerUp}
	bind:this={boardElement}
>
	{#each board as row, rowIndex (rowIndex)}
		<div class="row">
			{#each row as value, colIndex (colIndex)}
				<div class="tile" class:empty={value === 0} style:background-color={tileColor(value)}>
					{#if value !== 0}
						{value}
					{/if}
				</div>
			{/each}
		</div>
	{/each}
</div>

<style>
	.board {
		touch-action: none;
		display: grid;
		gap: 8px;

		width: 100%;
		max-width: 440px;
		margin-inline: auto;
	}
	.row {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 8px;
	}

	.tile {
		aspect-ratio: 1;
		display: grid;
		place-items: center;
		background-color: #eee4da;
		border-radius: 8px;
		font-size: 1.5rem;
		font-weight: 700;
	}

	.tile.empty {
		background-color: #d6d2ca;
	}
</style>
