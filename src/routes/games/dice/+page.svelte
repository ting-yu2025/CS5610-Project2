<script lang="ts">
  import type { PageData, ActionData } from './$types';
  let { data, form }: { data: PageData; form: ActionData } = $props();
</script>

<svelte:head><title>Liar's Dice | Ting-Yu's Arcade</title></svelte:head>

<main class="dice-page">
  <h1>Liar's Dice</h1>
  <p>Three to six players bid on hidden dice. Ones are wild. Challenge a bid you do not believe.</p>
  <p><a href="/high-score">See the high scores</a></p>
  {#if form?.message}<p role="alert">{form.message}</p>{/if}
  {#if data.loggedIn}
    <form method="POST" action="?/create">
      <button type="submit">Create room</button>
    </form>
    <form method="POST" action="?/join" class="dice-join">
      <label for="room-code">Join with room code</label>
      <input id="room-code" name="id" required minlength="8" maxlength="8" autocomplete="off" />
      <button type="submit">Join room</button>
    </form>
  {:else}
    <p><a href="/login">Log in</a> to create or join a room.</p>
  {/if}
  <h2>Rules in brief</h2>
  <ol>
    <li>Each player secretly rolls five dice.</li>
    <li>On your turn, raise the quantity or the face of the previous bid.</li>
    <li>Or challenge it. If the bid was false, the bidder loses a die; otherwise you do.</li>
    <li>The last player with dice wins.</li>
  </ol>
</main>
