<!--
	@component
	Least squares, live: drag the data points and the regression line, residuals,
	r and R² update. Optionally compare with your own line (intercept/slope sliders)
	to see that no other line has a smaller sum of squared residuals.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';
	import { leastSquares, correlation } from './stats-inference.js';

	const START = [
		[1, 2.2],
		[2, 3.4],
		[3, 3.1],
		[4, 4.8],
		[5, 4.6],
		[6, 6.3],
		[7, 6.0],
		[8, 7.6]
	];

	let fit = $state({ a: 0, b: 0, r: 0, r2: 0, sse: 0 });
	let showOwn = $state(false);
	let ownA = $state(1);
	let ownB = $state(0.5);
	/** @type {any[]} */
	let points = [];
	/** @type {any} */
	let boardRef;

	function computeFit() {
		const xs = points.map((p) => p.X());
		const ys = points.map((p) => p.Y());
		const f = leastSquares(xs, ys);
		return { ...f, r: correlation(xs, ys) };
	}
	// initial values so the readout is meaningful before the board loads
	{
		const xs = START.map((p) => p[0]);
		const ys = START.map((p) => p[1]);
		fit = { ...leastSquares(xs, ys), r: correlation(xs, ys) };
	}

	const ownSSE = $derived.by(() => {
		fit; // recompute when the points move
		const pts = points.length ? points.map((p) => [p.X(), p.Y()]) : START;
		return pts.reduce((s, [x, y]) => s + (y - ownA - ownB * x) ** 2, 0);
	});

	function reset() {
		points.forEach((p, i) => p.moveTo(START[i]));
		boardRef?.update();
		fit = computeFit();
	}

	/** @param {any} board */
	function setup(board) {
		boardRef = board;
		points = START.map(([x, y]) => board.create('point', [x, y], { name: '', size: 5, color: colors.blue }));
		const line = (/** @type {number} */ x) => {
			const f = computeFit();
			return f.a + f.b * x;
		};
		board.create('functiongraph', [line], { strokeColor: colors.red, strokeWidth: 2.5 });
		for (const P of points) {
			board.create('segment', [P, [() => P.X(), () => line(P.X())]], { strokeColor: colors.purple, dash: 2, strokeWidth: 1.5 });
			P.on('drag', () => (fit = computeFit()));
		}
		const own = board.create('functiongraph', [(/** @type {number} */ x) => ownA + ownB * x], {
			strokeColor: colors.green,
			strokeWidth: 2,
			dash: 3,
			visible: false
		});
		fit = computeFit();
		return () => own.setAttribute({ visible: showOwn });
	}
</script>

<JSXBoard
	bbox={[-0.5, 10.5, 10.5, -1]}
	height={380}
	{setup}
	deps={[showOwn, ownA, ownB]}
	caption="Drag the blue points. Red: least-squares line. Purple dashes: residuals. Green (optional): your own line."
>
	<div class="readout">
		<Tex math={`\\hat y = ${fit.a.toFixed(2)} ${fit.b < 0 ? '-' : '+'} ${Math.abs(fit.b).toFixed(2)}\\,x`} />
		<Tex math={`r = ${fit.r.toFixed(3)}`} />
		<Tex math={`R^2 = ${fit.r2.toFixed(3)}`} />
		<Tex math={`\\text{SSE} = ${fit.sse.toFixed(2)}`} />
	</div>
	<div class="row">
		<label><input type="checkbox" bind:checked={showOwn} /> try your own line</label>
		<button onclick={reset}>Reset points</button>
	</div>
	{#if showOwn}
		<Slider label="intercept" bind:value={ownA} min={-3} max={6} step={0.05} digits={2} />
		<Slider label="slope" bind:value={ownB} min={-1} max={2} step={0.01} digits={2} />
		<div class="readout own">
			<Tex math={`\\text{your SSE} = ${ownSSE.toFixed(2)} \\quad\\text{vs least squares } ${fit.sse.toFixed(2)}`} />
		</div>
	{/if}
</JSXBoard>

<style>
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.6rem 1rem;
		font-size: 0.95rem;
	}
	.own {
		color: #2a9d8f;
		margin-top: 0.2rem;
	}
	.row {
		display: flex;
		align-items: center;
		gap: 1rem;
		margin: 0.4rem 0 0.2rem;
		font-size: 0.9rem;
	}
	button {
		margin-left: auto;
		padding: 0.25rem 0.7rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
		cursor: pointer;
		font: inherit;
	}
</style>
