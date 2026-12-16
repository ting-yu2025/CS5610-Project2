<script lang="ts">
  import { onMount } from 'svelte';
  import type { DiceClientMessage, DiceServerMessage, DiceView } from '@ting-yu/arcade-core';
  import type { PageData, ActionData } from './$types';

  let { data, form }: { data: PageData; form: ActionData } = $props();
  let liveView = $state<DiceView | null>(null);
  let view: DiceView | null = $derived(liveView ?? (data.game as DiceView | null));
  let connected = $state(false);
  let socketError = $state('');
  let quantity = $state(1);
  let face = $state(2);
  let socket: WebSocket | null = null;

  onMount(() => {
    if (!data.game) return;
    let stopped = false;
    let retry: ReturnType<typeof setTimeout>;

    async function connect() {
      try {
        const response = await fetch(`/games/dice/${data.roomId}/ticket`, { method: 'POST' });
        const body = await response.json() as { ticket?: string; socketUrl?: string; error?: string };
        if (!response.ok || !body.ticket || !body.socketUrl) throw new Error(body.error || 'Connection failed');
        const ticket = body.ticket;
        if (stopped) return;
        socket = new WebSocket(body.socketUrl);
        socket.onopen = () => {
          socketError = '';
          const message: DiceClientMessage = { type: 'authenticate', payload: { ticket } };
          socket?.send(JSON.stringify(message));
        };
        socket.onmessage = (event) => {
          const message = JSON.parse(event.data) as DiceServerMessage;
          if (message.type === 'state') { liveView = message.payload; connected = true; }
          if (message.type === 'error') socketError = message.payload.message;
        };
        socket.onclose = () => {
          connected = false;
          if (!stopped) retry = setTimeout(connect, 2_000);
        };
      } catch (error) {
        socketError = error instanceof Error ? error.message : 'Connection failed';
        if (!stopped) retry = setTimeout(connect, 5_000);
      }
    }

    void connect();
    return () => { stopped = true; clearTimeout(retry); socket?.close(); };
  });

  function send(message: DiceClientMessage) {
    if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(message));
  }

  function bid(event: SubmitEvent) {
    event.preventDefault();
    send({ type: 'bid', payload: { quantity: Number(quantity), face: Number(face) } });
  }

  function challenge() { send({ type: 'challenge', payload: {} }); }

  function diceLabel(count: number, face: number): string {
    const singular = ['one', 'two', 'three', 'four', 'five', 'six'];
    const plural = ['ones', 'twos', 'threes', 'fours', 'fives', 'sixes'];
    return count + ' ' + ((count === 1 ? singular : plural)[face - 1] ?? String(face));
  }

  function challengeSummary(challenge: NonNullable<DiceView['lastChallenge']>): string {
    const allDice = Object.values(challenge.dice).flat();
    const faceCount = allDice.filter((die) => die === challenge.bid.face).length;
    const wildCount = challenge.bid.face === 1 ? 0 : allDice.filter((die) => die === 1).length;
    const wildText = wildCount > 0
      ? ' + ' + wildCount + ' wild ' + (wildCount === 1 ? 'one' : 'ones')
      : '';
    return diceLabel(faceCount, challenge.bid.face) + wildText + ' = ' + challenge.matching;
  }
</script>

<svelte:head><title>Dice room {data.roomId} | Ting-Yu's Arcade</title></svelte:head>

<main class="dice-page">
  <p><a href="/games/dice">← Liar's Dice</a></p>
  <h1>Dice room {data.roomId}</h1>
  {#if form?.message}<p role="alert">{form.message}</p>{/if}
  {#if data.canJoin}
    <p>Join this room with your account.</p>
    <form method="POST" action="?/join"><button type="submit">Join room</button></form>
  {/if}
  {#if view}
    {#if view.yourId}
      <p class="dice-identity">You are {view.players.find((player) => player.id === view.yourId)?.name}</p>
    {:else}
      <p class="dice-identity">Spectator view: current dice are hidden until a challenge.</p>
    {/if}
    <p role="status" aria-live="polite">{connected ? 'Live connection active' : 'Connecting to the live room…'}</p>
    {#if socketError}<p role="alert">{socketError}</p>{/if}
    {#if view.status === 'playing'}
      <p class="dice-turn-status" role="status" aria-live="polite">
        {#if view.turnPlayerId === view.yourId}
          Your turn
        {:else}
          Waiting for {view.players.find((player) => player.id === view.turnPlayerId)?.name}
        {/if}
      </p>
    {/if}
    <section class="dice-panel">
      <h2>Players</h2>
      <ul class="dice-players">
        {#each view.players as player}
          <li class={player.id === view.yourId ? 'dice-player-you' : undefined}>
            <strong>{player.name}</strong>{#if player.id === view.yourId}{' '}<strong>(You)</strong>{/if}
            — {player.diceCount} dice — {player.connected ? 'connected' : 'disconnected'}
            {#if view.turnPlayerId === player.id}<strong>(turn)</strong>{/if}
          </li>
        {/each}
      </ul>
      {#if view.status === 'waiting'}
        {#if view.yourId}
          <p>Share this room code with two more accounts. All players must be connected before starting.</p>
          <form method="POST" action="?/start"><button type="submit" disabled={!connected || view.players.length < 3 || view.players.some((player) => !player.connected)}>Start game</button></form>
        {:else}<p>Waiting for the players to start the game.</p>{/if}
      {/if}
    </section>

    {#if view.status !== 'waiting'}
      <section class="dice-panel">
        <h2>{view.yourId ? 'Your dice' : 'Current round'}</h2>
        {#if view.yourId}
          <div class="dice-hand" aria-label="Your dice">
            {#each view.yourDice as die}<span class="die" aria-label={`Die showing ${die}`}>{die}</span>{/each}
          </div>
        {/if}
        {#if view.lastBid}
          <p>{view.players.find((p) => p.id === view.lastBid?.playerId)?.name} bids
            {diceLabel(view.lastBid.bid.quantity, view.lastBid.bid.face)}.</p>
        {:else}<p>No bid yet.</p>{/if}
        {#if view.lastChallenge}
          <p>Result: {challengeSummary(view.lastChallenge)}.
            {view.lastChallenge.matching >= view.lastChallenge.bid.quantity ? 'Bid correct;' : 'Bid too high;'}
            {view.players.find((p) => p.id === view.lastChallenge?.loserId)?.name} loses 1 die.</p>
          <ul>
            {#each Object.entries(view.lastChallenge.dice) as [id, dice]}
              <li>{view?.players.find((p) => p.id === id)?.name}: {dice.join(', ')}</li>
            {/each}
          </ul>
        {/if}
      </section>
    {/if}

    {#if view.status === 'playing' && view.yourId}
      <section class="dice-panel">
        <h2>Your move</h2>
        <form onsubmit={bid} class="dice-bid">
          <label>Quantity <input type="number" min="1" max={view.players.reduce((sum, p) => sum + p.diceCount, 0)} bind:value={quantity} required /></label>
          <label>Face <select bind:value={face}>
            {#each [1, 2, 3, 4, 5, 6] as number}<option value={number}>{number}</option>{/each}
          </select></label>
          <button type="submit" disabled={!connected || view.turnPlayerId !== view.yourId}>Bid</button>
        </form>
        <button type="button" onclick={challenge} disabled={!connected || !view.lastBid || view.turnPlayerId !== view.yourId}>Challenge</button>
      </section>
    {/if}
    {#if view.status === 'finished'}
      <p class="dice-winner" role="status">Winner: {view?.players.find((p) => p.id === view?.winnerId)?.name}</p>
    {/if}
  {/if}
</main>
