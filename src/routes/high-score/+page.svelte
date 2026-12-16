<script lang="ts">
  import type { PageData } from './$types';
  let { data }: { data: PageData } = $props();
</script>

<svelte:head><title>Liar's Dice high scores | Ting-Yu's Arcade</title></svelte:head>

<main class="dice-page">
  <h1>Liar's Dice high scores</h1>
  <p>Players with the most completed-game wins.</p>
  {#if data.scores.length === 0}
    <p>No games have finished yet. <a href="/games/dice">Play Liar's Dice</a>.</p>
  {:else}
    <ol>
      {#each data.scores as score (score.userId)}
        <li><strong>{score.name}</strong> — {score.wins} {score.wins === 1 ? 'win' : 'wins'}</li>
      {/each}
    </ol>
  {/if}
  <p><a href="/games/dice">← Back to Liar's Dice</a></p>
</main>
