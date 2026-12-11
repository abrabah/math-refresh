<!--
	@component
	Static diagram: a rectangle (a room, a pen, a field) with its two side lengths labelled.
	Letters listed in `vars` are set as italic variables.

	<LabelledRectangle long="w + 4" short="w" inside="60 m²" vars={['w']} alt="…" />
	<LabelledRectangle long="50 − x" short="x" inside="pen" fence vars={['x']} alt="…" />

	Props: long (the horizontal side), short (the vertical side), inside, ratio (drawn height / width),
	fence (draw the outline as a fence with posts), alt, caption.
-->
<script>
	import { Figure } from '#components';

	let { long, short, inside = '', ratio = 0.6, fence = false, vars = ['x'], alt, caption = undefined } = $props();

	const W = 300;
	const H = $derived(Math.round(W * ratio));
	const ox = 70;
	const oy = 20;
	/** Split a label so that the listed letters become italic variables. */
	const parts = (/** @type {string} */ s) =>
		s.split(new RegExp(`\\b(${vars.join('|')})\\b`)).map((p) => ({ p, v: vars.includes(p) }));
	const posts = $derived.by(() => {
		const pts = [];
		const n = 8;
		const m = Math.max(2, Math.round(n * ratio));
		for (let i = 0; i <= n; i++) pts.push([ox + (i * W) / n, oy], [ox + (i * W) / n, oy + H]);
		for (let j = 1; j < m; j++) pts.push([ox, oy + (j * H) / m], [ox + W, oy + (j * H) / m]);
		return pts;
	});
</script>

{#snippet label(/** @type {string} */ s)}{#each parts(s) as { p, v }}{#if v}<tspan class="var">{p}</tspan>{:else}{p}{/if}{/each}{/snippet}

<Figure {alt} {caption} width={420}>
	<svg viewBox="0 0 {2 * ox + W} {oy + H + 44}">
		<rect x={ox} y={oy} width={W} height={H} class={fence ? 'fill-green' : 'fill-blue blue'} stroke={fence ? '#c96f2d' : undefined} stroke-width={fence ? 3 : 2} />
		{#if fence}
			{#each posts as [x, y]}
				<circle cx={x} cy={y} r="4" fill="#c96f2d" stroke="none" />
			{/each}
		{/if}
		{#if inside}
			<text x={ox + W / 2} y={oy + H / 2 + 6} text-anchor="middle">{@render label(inside)}</text>
		{/if}
		<text x={ox + W / 2} y={oy + H + 30} text-anchor="middle">{@render label(long)}</text>
		<text x={ox - 14} y={oy + H / 2 + 6} text-anchor="end">{@render label(short)}</text>
	</svg>
</Figure>
