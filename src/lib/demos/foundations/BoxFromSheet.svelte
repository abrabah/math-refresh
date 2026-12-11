<!--
	@component
	Static diagram: a square sheet with a square of side x cut from each corner (left),
	and the open box it folds into (right). Used by the polynomials and functions lessons.

	<BoxFromSheet side="20" />          square sheet, base 20 − 2x
	<BoxFromSheet side="20" other="30" /> rectangular 20 × 30 sheet
-->
<script>
	import { Figure } from '#components';

	let { side = '20', other = undefined, unit = 'cm' } = $props();

	// Drawing coordinates (not to scale with the real sheet). Sheet: 200 wide, cut: 40.
	const s0 = 60; // sheet's left/top edge
	const W = $derived(other ? 260 : 200); // drawn width
	const H = 200; // drawn height
	const c = 40; // drawn cut
	const sheet = $derived(
		[
			[s0 + c, s0], [s0 + W - c, s0], [s0 + W - c, s0 + c], [s0 + W, s0 + c],
			[s0 + W, s0 + H - c], [s0 + W - c, s0 + H - c], [s0 + W - c, s0 + H], [s0 + c, s0 + H],
			[s0 + c, s0 + H - c], [s0, s0 + H - c], [s0, s0 + c], [s0 + c, s0 + c]
		].map((p) => p.join(',')).join(' ')
	);
	const corners = $derived([
		[s0, s0], [s0 + W - c, s0], [s0, s0 + H - c], [s0 + W - c, s0 + H - c]
	]);

	// The folded box, in oblique projection: front width bw, depth offset (dx, dy), height h.
	const bx = $derived(s0 + W + 110); // front-bottom-left corner
	const by = 255;
	const bw = $derived(other ? 150 : 120);
	const dx = 55;
	const dy = -38;
	const h = 45;
	const P = $derived({
		A: [bx, by], B: [bx + bw, by], C: [bx + bw + dx, by + dy], D: [bx + dx, by + dy]
	});
	const up = (/** @type {number[]} */ p) => [p[0], p[1] - h];
	const poly = (/** @type {number[][]} */ ...pts) => pts.map((p) => p.join(',')).join(' ');
	const total = $derived(bx + bw + dx + 70);

	const longSide = $derived(other ?? side);
</script>

<Figure
	alt="A {side} by {longSide} {unit} sheet with an x by x square cut from each corner and dashed fold lines around the base, and the open box it folds into: height x, base {longSide} minus 2x by {side} minus 2x."
	caption="Cut a square of side x from each corner, fold the four flaps up along the dashed lines, and the flaps become the walls."
	width={other ? 640 : 600}
>
	<svg viewBox="0 30 {total} 275">
		<defs>
			<marker id="box-sheet-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
		</defs>

		<!-- the flat sheet -->
		<polygon points={sheet} class="fill-blue blue" />
		{#each corners as [x, y]}
			<rect {x} {y} width={c} height={c} class="fill-red red dash" />
		{/each}
		<rect x={s0 + c} y={s0 + c} width={W - 2 * c} height={H - 2 * c} class="fill-green ink dash" />
		<text x={s0 + W / 2} y={s0 + H / 2 + 5} text-anchor="middle">base</text>

		<!-- labels on the top-left cut -->
		<text x={s0 + c / 2} y={s0 - 8} text-anchor="middle" class="var red">x</text>
		<text x={s0 - 12} y={s0 + c / 2 + 5} text-anchor="middle" class="var red">x</text>
		<!-- the base's sides -->
		<text x={s0 + W / 2} y={s0 + H - c / 2 + 5} text-anchor="middle">{longSide} − 2<tspan class="var">x</tspan></text>
		<text x={s0 + W - c / 2} y={s0 + H / 2 + 5} text-anchor="middle" transform="rotate(-90 {s0 + W - c / 2} {s0 + H / 2})">{side} − 2<tspan class="var">x</tspan></text>
		<!-- the whole sheet -->
		<line x1={s0} y1={s0 + H + 22} x2={s0 + W} y2={s0 + H + 22} class="muted" stroke-width="1.2" marker-start="url(#box-sheet-arrow)" marker-end="url(#box-sheet-arrow)" />
		<text x={s0 + W / 2} y={s0 + H + 42} text-anchor="middle" class="muted">{longSide} {unit}</text>
		{#if other}
			<line x1={s0 - 36} y1={s0} x2={s0 - 36} y2={s0 + H} class="muted" stroke-width="1.2" marker-start="url(#box-sheet-arrow)" marker-end="url(#box-sheet-arrow)" />
			<text x={s0 - 44} y={s0 + H / 2} text-anchor="middle" class="muted" transform="rotate(-90 {s0 - 44} {s0 + H / 2})">{side} {unit}</text>
		{/if}

		<!-- fold arrow -->
		<line x1={s0 + W + 22} y1={s0 + H / 2} x2={s0 + W + 82} y2={s0 + H / 2} class="muted" stroke-width="1.5" marker-end="url(#box-sheet-arrow)" />
		<text x={s0 + W + 52} y={s0 + H / 2 - 10} text-anchor="middle" class="small muted">fold up</text>

		<!-- the open box: inside walls first, then the base, then the outside walls -->
		<polygon points={poly(P.D, P.C, up(P.C), up(P.D))} class="fill-red red" />
		<polygon points={poly(P.A, P.D, up(P.D), up(P.A))} class="fill-red red" />
		<polygon points={poly(P.A, P.B, P.C, P.D)} class="fill-green ink" />
		<polygon points={poly(P.A, P.B, up(P.B), up(P.A))} fill="#f6d5d5" class="red" />
		<polygon points={poly(P.B, P.C, up(P.C), up(P.B))} fill="#f1c4c4" class="red" />

		<!-- box dimensions -->
		<text x={P.A[0] + bw / 2} y={by + 24} text-anchor="middle">{longSide} − 2<tspan class="var">x</tspan></text>
		<text x={P.B[0] + dx / 2 + 12} y={by + dy / 2 + 18} text-anchor="start">{side} − 2<tspan class="var">x</tspan></text>
		<text x={P.C[0] + 10} y={P.C[1] - h / 2 + 6} class="var red">x</text>
	</svg>
</Figure>
