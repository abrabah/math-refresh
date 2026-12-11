<!--
	@component
	Static diagram: the path of a ball dropped from 10 m that rebounds to 3/4 of its previous
	height each time. Heights to scale; the horizontal drift is only there to separate the bounces.
	Used by the infinite series lesson.
-->
<script>
	import { Figure } from '#components';

	const h0 = 10;
	const q = 0.75;
	const sy = 19; // px per metre
	const c = 13; // horizontal px per √m of height (time to fall ∝ √h)
	const ground = 225;
	const x0 = 70;
	const Y = (/** @type {number} */ h) => ground - h * sy;

	// trajectory: the drop, then bounces of height h0·qⁿ
	const arcs = (() => {
		/** @type {{ x1: number, x2: number, h: number }[]} */
		const list = [];
		let x = x0 + c * Math.sqrt(h0);
		for (let n = 1; n <= 8; n++) {
			const h = h0 * q ** n;
			const w = 2 * c * Math.sqrt(h);
			list.push({ x1: x, x2: x + w, h });
			x += w;
		}
		return list;
	})();
	/** parabola through (x1, ground), apex (mid, Y(h)), (x2, ground) as a quadratic Bézier */
	const bounce = (/** @type {{ x1: number, x2: number, h: number }} */ a) =>
		`M${a.x1},${ground} Q${(a.x1 + a.x2) / 2},${ground - 2 * a.h * sy} ${a.x2},${ground}`;
	const drop = `M${x0},${Y(h0)} Q${(x0 + arcs[0].x1) / 2},${Y(h0)} ${arcs[0].x1},${ground}`;
	const labels = ['7.5 m', '5.625 m'];
</script>

<Figure
	alt="A ball dropped from 10 m falls to the ground, then bounces up to 7.5 m, then 5.625 m, and so on, each bounce three quarters as high as the one before. The bounce heights are marked with dashed vertical lines."
	caption="After the first 10 m fall, each rebound height is covered twice: once up, once down."
	width={520}
>
	<svg viewBox="20 18 470 236">
		<line x1="30" y1={ground} x2="485" y2={ground} class="ink" stroke-width="1.5" />
		<path d={drop} fill="none" class="blue" stroke-width="2" />
		{#each arcs as a}
			<path d={bounce(a)} fill="none" class="blue" stroke-width="2" />
		{/each}
		<circle cx={x0} cy={Y(h0) - 8} r="8" class="fill-red red" />

		<!-- heights -->
		<line x1={x0 - 22} y1={Y(h0)} x2={x0 - 22} y2={ground} class="muted dash" />
		<text x={x0 - 28} y={(Y(h0) + ground) / 2 + 5} text-anchor="end" class="small">10 m</text>
		{#each arcs.slice(0, 2) as a, i}
			{@const xm = (a.x1 + a.x2) / 2}
			<line x1={xm} y1={Y(a.h)} x2={xm} y2={ground} class="red dash" />
			<text x={xm + 6} y={Y(a.h) - 6} class="small red">{labels[i]}</text>
		{/each}
		{#each arcs.slice(2, 6) as a}
			{@const xm = (a.x1 + a.x2) / 2}
			<line x1={xm} y1={Y(a.h)} x2={xm} y2={ground} class="red dash" />
		{/each}
	</svg>
</Figure>
