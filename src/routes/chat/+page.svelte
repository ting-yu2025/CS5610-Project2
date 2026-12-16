<script lang="ts">
  import { onMount } from 'svelte';
  import type { ChatClientMessage, ChatEntry, ChatServerMessage } from '@ting-yu/arcade-core';

  let messages = $state<ChatEntry[]>([]);
  let messageText = $state('');
  let connected = $state(false);
  let socketError = $state('');
  let socket: WebSocket | null = null;

  onMount(() => {
    let stopped = false;
    let retry: ReturnType<typeof setTimeout>;

    async function connect() {
      try {
        const response = await fetch('/chat/ticket', { method: 'POST' });
        const body = await response.json() as { ticket?: string; socketUrl?: string; error?: string };
        if (!response.ok || !body.ticket || !body.socketUrl) throw new Error(body.error || 'Connection failed');
        if (stopped) return;
        socket = new WebSocket(body.socketUrl);
        socket.onopen = () => {
          const message: ChatClientMessage = { type: 'authenticate', payload: { ticket: body.ticket! } };
          socket?.send(JSON.stringify(message));
        };
        socket.onmessage = (event) => {
          const message = JSON.parse(event.data) as ChatServerMessage;
          if (message.type === 'history') {
            messages = message.payload.messages;
            connected = true;
            socketError = '';
          }
          if (message.type === 'chat') messages = [...messages, message.payload];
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

  function send(event: SubmitEvent) {
    event.preventDefault();
    const text = messageText.trim();
    if (!text || socket?.readyState !== WebSocket.OPEN) return;
    const message: ChatClientMessage = { type: 'chat', payload: { text } };
    socket.send(JSON.stringify(message));
    messageText = '';
  }
</script>

<svelte:head><title>Chat | Ting-Yu's Arcade</title></svelte:head>

<main class="dice-page">
  <h1>Arcade chat</h1>
  <p role="status">{connected ? 'Live chat connected' : 'Connecting to chat…'}</p>
  {#if socketError}<p role="alert">{socketError}</p>{/if}
  <ul class="chat-messages" aria-live="polite">
    {#each messages as message (message.id)}
      <li><strong>{message.name}</strong> <small>{new Date(message.sentAt).toLocaleTimeString()}</small><br />{message.text}</li>
    {/each}
  </ul>
  <form onsubmit={send}>
    <label for="chat-text">Message</label>
    <textarea id="chat-text" bind:value={messageText} maxlength="500" required></textarea>
    <button type="submit" disabled={!connected || !messageText.trim()}>Send</button>
  </form>
</main>

<style>
  .chat-messages { list-style: none; padding: 0; }
  .chat-messages li { padding: 0.75rem; margin: 0.5rem 0; border: 1px solid #aaa; border-radius: 0.5rem; overflow-wrap: anywhere; }
  textarea { display: block; width: 100%; min-height: 5rem; margin: 0.5rem 0; }
</style>
