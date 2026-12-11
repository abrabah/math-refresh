<!--
	@component
	An arrow for the static linear-algebra figures: a line with a solid head at `to`.
	Use it inside the <svg> of a <Figure>; no marker ids needed.

	<SvgArrow from={[20, 100]} to={[120, 40]} colour="blue" />
	<SvgArrow from={[0, 0]} to={[50, 0]} colour="muted" width={1.5} head={8} dash />
-->
<svelte:options namespace="svg" />

<script>
	const fills = {
		ink: '#2b3445',
		muted: '#8a94a6',
		blue: '#3d7dd8',
		red: '#e05d5d',
		green: '#2a9d8f',
		orange: '#f4a261',
		purple: '#7b61c9',
		gold: '#d4a017'
	};

	/** @type {{ from: number[], to: number[], colour?: keyof typeof fills, width?: number, head?: number, dash?: boolean, both?: boolean }} */
	let { from, to, colour = 'ink', width = 2.5, head = 11, dash = false, both = false } = $props();

	const geom = $derived.by(() => {
		const [x1, y1] = from;
		const [x2, y2] = to;
		const len = Math.hypot(x2 - x1, y2 - y1) || 1;
		const ux = (x2 - x1) / len;
		const uy = (y2 - y1) / len;
		const w = head * 0.42;
		const tri = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ s) =>
			[
				[x, y],
				[x - s * head * ux - w * uy, y - s * head * uy + w * ux],
				[x - s * head * ux + w * uy, y - s * head * uy - w * ux]
			]
				.map((p) => p.join(','))
				.join(' ');
		return {
			a: both ? [x1 + ux * head * 0.8, y1 + uy * head * 0.8] : [x1, y1],
			b: [x2 - ux * head * 0.8, y2 - uy * head * 0.8],
			end: tri(x2, y2, 1),
			start: both ? tri(x1, y1, -1) : ''
		};
	});
</script>

<line
	x1={geom.a[0]}
	y1={geom.a[1]}
	x2={geom.b[0]}
	y2={geom.b[1]}
	class="{colour}{dash ? ' dash' : ''}"
	stroke-width={width}
/>
<polygon points={geom.end} fill={fills[colour]} />
{#if both}<polygon points={geom.start} fill={fills[colour]} />{/if}
