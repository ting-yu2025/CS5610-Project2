<script>
	import favicon from '#lib/assets/favicon.svg';
	import '../app.css';

	/** @type {{children: import('svelte').Snippet}} */
	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<header>
	<p>Ting-Yu's Arcade</p>
	<nav>
		<ul>
			<li><a href="/">Home</a></li>
			<li><a href="/game/">Game</a></li>
			<li><a href="/about/">About</a></li>
			<li><a href="/contact/">Contact</a></li>
			<li><a href="/2048/">2048</a></li>
		</ul>
	</nav>
</header>

{@render children()}
<footer>
	<p>© 2026 Ting-Yu</p>

</footer>
