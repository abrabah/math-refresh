<!--
	@component
	Monte Carlo estimate of π: throw random darts at the unit square and count the fraction
	inside the quarter circle. Shows the running estimate and a log–log plot of the error
	against the number of darts, with the 1/√N reference line.
	All randomness happens in event handlers, so server rendering is deterministic.
-->
<script>
	import { Plotly, Tex, colors } from '#components';

	const SIZE = 320;
	const DRAW_LIMIT = 50000; // stop drawing dots after this many (counting continues)

	let n = $state(0);
	let inside = $state(0);
	/** @type {{ x: number[], y: number[] }} */
	let errTrace = $state({ x: [], y: [] });
	/** @type {HTMLCanvasElement | undefined} */
	let canvas = $state();

	const estimate = $derived(n ? (4 * inside) / n : NaN);
	const err = $derived(Math.abs(estimate - Math.PI));
	const se = $derived(n ? Math.sqrt((Math.PI * (4 - Math.PI)) / n) : NaN);

	// checkpoints for the error plot: about 20 per decade
	let nextCheck = 1;
	/** @type {number[]} */
	let ex = [];
	/** @type {number[]} */
	let ey = [];

	function drawBackground() {
		const ctx = canvas?.getContext('2d');
		if (!ctx) return;
		ctx.clearRect(0, 0, SIZE, SIZE);
		ctx.fillStyle = '#fff';
		ctx.fillRect(0, 0, SIZE, SIZE);
		ctx.strokeStyle = colors.ink;
		ctx.lineWidth = 2;
		ctx.beginPath();
		ctx.arc(0, SIZE, SIZE, -Math.PI / 2, 0);
		ctx.stroke();
		ctx.strokeRect(1, 1, SIZE - 2, SIZE - 2);
	}

	/** @param {number} count */
	function throwDarts(count) {
		const ctx = canvas?.getContext('2d');
		let ins = inside;
		let total = n;
		const dotSize = total + count > 5000 ? 1.5 : 3;
		for (let i = 0; i < count; i++) {
			const x = Math.random();
			const y = Math.random();
			const hit = x * x + y * y <= 1;
			if (hit) ins++;
			total++;
			if (ctx && total <= DRAW_LIMIT) {
				ctx.fillStyle = hit ? colors.blue : colors.red;
				ctx.fillRect(x * SIZE - dotSize / 2, (1 - y) * SIZE - dotSize / 2, dotSize, dotSize);
			}
			if (total >= nextCheck) {
				ex.push(total);
				ey.push(Math.max(Math.abs((4 * ins) / total - Math.PI), 1e-6));
				nextCheck = Math.ceil(nextCheck * 1.122);
			}
		}
		inside = ins;
		n = total;
		errTrace = { x: [...ex], y: [...ey] };
	}

	function reset() {
		n = 0;
		inside = 0;
		nextCheck = 1;
		ex = [];
		ey = [];
		errTrace = { x: [], y: [] };
		drawBackground();
	}

	$effect(() => {
		if (canvas) drawBackground();
	});

	const refX = [1, 1e7];
	const data = $derived([
		{ x: errTrace.x, y: errTrace.y, name: '|estimate − π|', mode: 'lines', line: { color: colors.blue, width: 2 } },
		{
			x: refX,
			y: refX.map((v) => Math.sqrt((Math.PI * (4 - Math.PI)) / v)),
			name: 'standard error 1.64/√N',
			mode: 'lines',
			line: { color: colors.red, dash: 'dash', width: 2 }
		}
	]);
	const layout = {
		xaxis: { type: 'log', title: { text: 'number of darts N' }, exponentformat: 'power' },
		yaxis: { type: 'log', title: { text: 'error' }, exponentformat: 'power', range: [-4.5, 0.5] },
		legend: { x: 0.45, y: 0.98, bgcolor: 'rgba(255,255,255,0.8)' },
		margin: { l: 60, r: 15, t: 15, b: 50 }
	};
</script>

<figure class="plot">
	<div class="row">
		<div class="board">
			<canvas bind:this={canvas} width={SIZE} height={SIZE}></canvas>
		</div>
		<div class="side">
			<div class="buttons">
				<button onclick={() => throwDarts(1)}>+1</button>
				<button onclick={() => throwDarts(100)}>+100</button>
				<button onclick={() => throwDarts(1000)}>+1 000</button>
				<button onclick={() => throwDarts(10000)}>+10 000</button>
				<button onclick={() => throwDarts(100000)}>+100 000</button>
				<button onclick={reset}>Reset</button>
			</div>
			<div class="readout">
				<div>Darts thrown: <b>{n.toLocaleString('en')}</b></div>
				<div>Inside quarter circle: <b>{inside.toLocaleString('en')}</b></div>
				{#if n > 0}
					<div><Tex math={`\\pi \\approx 4 \\times \\frac{${inside}}{${n}} = ${estimate.toFixed(5)}`} /></div>
					<div>Error: <b>{err.toExponential(2)}</b>, typical error <Tex math={`1.64/\\sqrt{N}`} /> = {se.toExponential(2)}</div>
				{:else}
					<div class="muted">Throw some darts to start.</div>
				{/if}
				{#if n > DRAW_LIMIT}<div class="muted">(Only the first {DRAW_LIMIT.toLocaleString('en')} darts are drawn.)</div>{/if}
			</div>
		</div>
	</div>
	<Plotly {data} {layout} height={300} />
	<figcaption>Blue darts land inside the quarter circle, red ones outside. The error wanders randomly but follows the 1/√N trend: 100 times more darts for one more digit.</figcaption>
</figure>

<style>
	.plot {
		margin: 1.5rem 0;
		padding: 0.8rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		box-shadow: var(--shadow-sm);
		font-family: var(--font-ui);
		font-size: 0.92rem;
	}
	.plot :global(.plot) {
		margin: 0.5rem 0 0;
		border: none;
		box-shadow: none;
		padding: 0;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
		align-items: flex-start;
	}
	canvas {
		width: 100%;
		max-width: 320px;
		aspect-ratio: 1;
		border-radius: 6px;
		display: block;
	}
	.board {
		flex: 0 1 320px;
	}
	.side {
		flex: 1 1 220px;
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
		margin-bottom: 0.7rem;
	}
	button {
		font: inherit;
		font-size: 0.85rem;
		padding: 0.2rem 0.6rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
		cursor: pointer;
	}
	button:hover {
		border-color: var(--accent);
	}
	.readout {
		display: grid;
		gap: 0.35rem;
	}
	.muted {
		color: var(--text-muted);
	}
	figcaption {
		margin-top: 0.4rem;
		font-size: 0.85rem;
		color: var(--text-muted);
		text-align: center;
	}
</style>
