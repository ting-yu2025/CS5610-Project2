<script lang="ts">
	import { enhance } from '$app/forms';
	let { form } = $props();
	let busy = $state(false);
</script>

<main>
	<h1>Create an account</h1>
	{#if form?.message}<p role="alert">{form.message}</p>{/if}
	<form method="POST" enctype="multipart/form-data" class="account-form" use:enhance={() => { busy = true; return async ({ update }) => { await update(); busy = false; }; }}>
		<label>Email <input type="email" name="email" autocomplete="email" required /></label>
		<label>Password <input type="password" name="password" autocomplete="new-password" minlength="8" required /></label>
		<label>Profile image (optional, PNG/JPEG/WebP/GIF, under 100 KB) <input type="file" name="icon" accept="image/png,image/jpeg,image/webp,image/gif" /></label>
		<button type="submit" disabled={busy}>{busy ? 'Creating account…' : 'Register'}</button>
	</form>
	<p>Already registered? <a href="/login/">Log in</a>.</p>
</main>
