<script lang="ts">
	import { enhance } from '$app/forms';
	let { form } = $props();
	let busy = $state(false);
</script>

<main>
	<h1>Log in</h1>
	{#if form?.message}<p role="alert">{form.message}</p>{/if}
	<form method="POST" class="account-form" use:enhance={() => { busy = true; return async ({ update }) => { await update(); busy = false; }; }}>
		<label>Email <input type="email" name="email" autocomplete="email" required /></label>
		<label>Password <input type="password" name="password" autocomplete="current-password" required /></label>
		<button type="submit" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
	</form>
	<p>New here? <a href="/register/">Create an account</a>.</p>
</main>
