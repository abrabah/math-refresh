<!--
	@component
	Static diagram: a region tiled by small squares, each walked counter-clockwise. On every inside
	edge the two neighbours' arrows point opposite ways and cancel; only the outer boundary is left.
	Used by the Green's theorem lesson.
-->
<script>
	import { Figure } from '#components';
	import FigArrows from './FigArrows.svelte';

	const uid = $props.id();
	const n = 3; // columns
	const m = 2; // rows
	const c = 100; // cell size
	const x0 = 60;
	const y0 = 30;
	const ins = 9; // how far each cell's arrows sit inside it

	/** @type {{ x1: number, y1: number, x2: number, y2: number, outer: boolean }[]} */
	const arrows = [];
	for (let i = 0; i < n; i++) {
		for (let j = 0; j < m; j++) {
			const L = x0 + i * c + ins;
			const R = x0 + (i + 1) * c - ins;
			const T = y0 + j * c + ins;
			const B = y0 + (j + 1) * c - ins;
			const f = (/** @type {number} */ u, /** @type {number} */ v) => u + 0.22 * (v - u);
			const g = (/** @type {number} */ u, /** @type {number} */ v) => u + 0.78 * (v - u);
			// bottom (rightwards), right (up), top (leftwards), left (down): counter-clockwise on screen
			arrows.push({ x1: f(L, R), y1: B, x2: g(L, R), y2: B, outer: j === m - 1 });
			arrows.push({ x1: R, y1: f(B, T), x2: R, y2: g(B, T), outer: i === n - 1 });
			arrows.push({ x1: f(R, L), y1: T, x2: g(R, L), y2: T, outer: j === 0 });
			arrows.push({ x1: L, y1: f(T, B), x2: L, y2: g(T, B), outer: i === 0 });
		}
	}
</script>

<Figure
	alt="A rectangle cut into a 3 by 2 grid of small squares. Inside each square, arrows run counter-clockwise along its four edges. Where two squares share an edge, their arrows run side by side in opposite directions (grey). The arrows along the outside of the rectangle (red) join up into one counter-clockwise loop."
	caption="Each inside edge is walked twice, once each way (grey), and cancels. Only the boundary (red) is left."
	width={460}
>
	<svg viewBox="40 15 340 240">
		<FigArrows {uid} />
		<rect x={x0} y={y0} width={n * c} height={m * c} class="fill-blue ink" stroke-width="1.5" />
		{#each Array.from({ length: n - 1 }, (_, i) => i + 1) as i (i)}
			<line x1={x0 + i * c} y1={y0} x2={x0 + i * c} y2={y0 + m * c} class="ink" stroke-width="1" />
		{/each}
		{#each Array.from({ length: m - 1 }, (_, j) => j + 1) as j (j)}
			<line x1={x0} y1={y0 + j * c} x2={x0 + n * c} y2={y0 + j * c} class="ink" stroke-width="1" />
		{/each}
		{#each arrows as a, k (k)}
			<line x1={a.x1} y1={a.y1} x2={a.x2} y2={a.y2} class={a.outer ? 'red' : 'muted'} stroke-width={a.outer ? 2.2 : 1.6} marker-end="url(#{uid}-{a.outer ? 'red' : 'muted'})" />
		{/each}
	</svg>
</Figure>
