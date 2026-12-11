<!--
	@component
	Least-squares line fitting. Drag the data points: the best-fit line, its residuals and
	(optionally) the squared errors update live. Try to beat it with your own line.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';
	import { fmt } from './spaces-linalg.js';

	let pts = $state([
		[0, 1],
		[1, 3],
		[2, 4],
		[3, 4],
		[4.5, 0.5]
	]);
	let outlier = $state(false);
	let showSquares = $state(true);
	let mine = $state(false);
	let m = $state(0.5);
	let b = $state(2);

	const active = $derived(outlier ? pts : pts.slice(0, 4));
	const fit = $derived.by(() => {
		const n = active.length;
		let sx = 0, sy = 0, sxx = 0, sxy = 0;
		for (const [x, y] of active) {
			sx += x;
			sy += y;
			sxx += x * x;
			sxy += x * y;
		}
		const den = n * sxx - sx * sx;
		if (Math.abs(den) < 1e-9) return { ok: false, c0: sy / n, c1: 0 };
		const c1 = (n * sxy - sx * sy) / den;
		return { ok: true, c1, c0: (sy - c1 * sx) / n };
	});
	const sse = (/** @type {number} */ c0, /** @type {number} */ c1) => active.reduce((s, [x, y]) => s + (y - c0 - c1 * x) ** 2, 0);
	const best = $derived(sse(fit.c0, fit.c1));
	const yours = $derived(sse(b, m));

	/** @param {any} board */
	function setup(board) {
		const hidden = (/** @type {() => number} */ fx, /** @type {() => number} */ fy) => board.create('point', [fx, fy], { visible: false });
		const yhat = (/** @type {number} */ x) => fit.c0 + fit.c1 * x;
		board.create('functiongraph', [(/** @type {number} */ x) => yhat(x)], { strokeColor: colors.blue, strokeWidth: 3, highlight: false });
		const myLine = board.create('functiongraph', [(/** @type {number} */ x) => b + m * x], { strokeColor: colors.purple, strokeWidth: 2, dash: 2, highlight: false });
		/** @type {any[]} */
		const extras = [];
		/** @type {any[]} */
		const squares = [];
		/** @type {any[]} */
		const points = [];
		pts.forEach((p, i) => {
			const P = board.create('point', [p[0], p[1]], { name: '', size: 5, color: colors.ink, showInfobox: false });
			P.on('drag', () => (pts[i] = [P.X(), P.Y()]));
			points.push(P);
			const F = hidden(() => P.X(), () => yhat(P.X()));
			const seg = board.create('segment', [P, F], { strokeColor: colors.red, strokeWidth: 2, highlight: false });
			// square with side |residual|, drawn to the right of the point
			const side = () => Math.abs(P.Y() - yhat(P.X()));
			const sq = board.create('polygon', [hidden(() => P.X(), () => P.Y()), hidden(() => P.X(), () => yhat(P.X())), hidden(() => P.X() + side(), () => yhat(P.X())), hidden(() => P.X() + side(), () => P.Y())], {
				fillColor: colors.red,
				fillOpacity: 0.12,
				borders: { strokeColor: colors.red, strokeOpacity: 0.3, strokeWidth: 1 },
				vertices: { visible: false },
				highlight: false
			});
			squares.push(sq);
			if (i === 4) extras.push(P, seg, sq);
		});
		const update = () => {
			myLine.setAttribute({ visible: mine });
			squares.forEach((sq, i) => {
				const on = showSquares && (i < 4 || outlier);
				sq.setAttribute({ visible: on });
				sq.borders.forEach((/** @type {any} */ e) => e.setAttribute({ visible: on }));
			});
			extras.slice(0, 2).forEach((e) => e.setAttribute({ visible: outlier }));
			points[4].setAttribute({ color: colors.orange });
		};
		update();
		return update;
	}
</script>

<JSXBoard
	bbox={[-1, 7, 6.5, -1.5]}
	height={400}
	keepAspectRatio
	{setup}
	deps={[pts, outlier, showSquares, mine, m, b]}
	caption="Drag the black points. Red segments: residuals. Shaded squares: squared errors, whose total area least squares makes as small as possible."
>
	<div class="row">
		<label><input type="checkbox" bind:checked={showSquares} /> show squared errors</label>
		<label><input type="checkbox" bind:checked={outlier} /> add an outlier (orange)</label>
		<label><input type="checkbox" bind:checked={mine} /> try my own line</label>
	</div>
	{#if mine}
		<div class="grid2">
			<Slider label="my slope" bind:value={m} min={-2} max={3} step={0.05} />
			<Slider label="my intercept" bind:value={b} min={-2} max={5} step={0.05} />
		</div>
	{/if}
	<div class="readout">
		<span class="blue"><Tex math={`\\text{best fit: } y = ${fmt(fit.c0, 3)} ${fit.c1 < 0 ? '-' : '+'} ${fmt(Math.abs(fit.c1), 3)}\\,x, \\quad \\text{SSE} = ${fmt(best, 3)}`} /></span>
		{#if mine}
			<span class="purple"><Tex math={`\\text{yours: } y = ${fmt(b)} ${m < 0 ? '-' : '+'} ${fmt(Math.abs(m))}\\,x, \\quad \\text{SSE} = ${fmt(yours, 3)}`} /></span>
		{/if}
	</div>
</JSXBoard>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem 1.2rem;
		font-size: 0.9rem;
		margin-bottom: 0.3rem;
	}
	.grid2 {
		display: grid;
		grid-template-columns: 1fr 1fr;
		column-gap: 1.5rem;
	}
	@media (max-width: 600px) {
		.grid2 {
			grid-template-columns: 1fr;
		}
	}
	.readout {
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
	.blue {
		color: #3d7dd8;
	}
	.purple {
		color: #7b61c9;
	}
</style>
