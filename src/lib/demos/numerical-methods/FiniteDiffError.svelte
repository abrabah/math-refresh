<!--
	@component
	Error of finite-difference derivative approximations as a function of the step h, on a
	log-log plot. Truncation error falls as h shrinks; rounding error grows like eps/h:
	the total traces a "V", with its minimum at the optimal step.
-->
<script>
	import { Plotly, colors } from '#components';

	const fns = [
		{ label: 'eˣ', f: Math.exp, df: Math.exp },
		{ label: 'sin x', f: Math.sin, df: Math.cos },
		{ label: '√x', f: Math.sqrt, df: (/** @type {number} */ x) => 0.5 / Math.sqrt(x) },
		{ label: 'ln x', f: Math.log, df: (/** @type {number} */ x) => 1 / x }
	];

	let fi = $state(0);
	let x0 = $state(1);
	let single = $state(false);
	let showFive = $state(true);

	const data = $derived.by(() => {
		const { f: f64, df } = fns[fi];
		const r = single ? Math.fround : (/** @type {number} */ v) => v;
		const f = (/** @type {number} */ x) => r(f64(r(x)));
		const x = r(x0);
		const exact = df(x0);
		const hs = [];
		for (let p = -16; p <= 0.001; p += 0.05) hs.push(10 ** p);
		/** @param {(h: number) => number} D */
		const err = (D) =>
			hs.map((h) => {
				const e = Math.abs(D(h) - exact);
				return e > 0 && Number.isFinite(e) ? e : null;
			});
		const forward = err((h) => r(r(f(r(x + h)) - f(x)) / h));
		const central = err((h) => r(r(f(r(x + h)) - f(r(x - h))) / (2 * h)));
		const five = err((h) => r((-f(r(x + 2 * h)) + 8 * f(r(x + h)) - 8 * f(r(x - h)) + f(r(x - 2 * h))) / (12 * h)));
		const traces = [
			{ x: hs, y: forward, name: 'forward  O(h)', mode: 'lines', line: { color: colors.red, width: 2 } },
			{ x: hs, y: central, name: 'central  O(h²)', mode: 'lines', line: { color: colors.blue, width: 2 } }
		];
		if (showFive) traces.push({ x: hs, y: five, name: 'five-point  O(h⁴)', mode: 'lines', line: { color: colors.green, width: 2 } });
		return traces;
	});

	const layout = $derived({
		xaxis: { type: 'log', title: { text: 'step size h' }, exponentformat: 'power', dtick: 2 },
		yaxis: { type: 'log', title: { text: 'absolute error' }, exponentformat: 'power', range: [single ? -9 : -16, 1], dtick: 2 },
		legend: { x: 0.01, y: 0.02, yanchor: 'bottom', bgcolor: 'rgba(255,255,255,0.85)' }
	});
</script>

<Plotly {data} {layout} height={380} caption="Right side: truncation error, a straight line of slope 1, 2 or 4. Left side: rounding error, growing like ε/h. The bottom of each V is the best achievable accuracy.">
	<div class="row">
		<span class="label">f(x) =</span>
		{#each fns as fn, i}
			<button class:active={fi === i} onclick={() => (fi = i)}>{fn.label}</button>
		{/each}
	</div>
	<div class="row">
		<span class="label">at x =</span>
		<input type="range" bind:value={x0} min={0.2} max={3} step={0.1} />
		<span class="val">{x0.toFixed(1)}</span>
	</div>
	<div class="row">
		<span class="label">Precision</span>
		<button class:active={!single} onclick={() => (single = false)}>double (64-bit)</button>
		<button class:active={single} onclick={() => (single = true)}>single (32-bit)</button>
		<label><input type="checkbox" bind:checked={showFive} /> five-point formula</label>
	</div>
</Plotly>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
		margin: 0.25rem 0;
		font-size: 0.9rem;
	}
	.label {
		font-weight: 600;
		min-width: 4.5rem;
	}
	.val {
		font-family: var(--font-mono);
	}
	input[type='range'] {
		flex: 1;
		accent-color: var(--accent);
	}
	button {
		font: inherit;
		font-size: 0.85rem;
		padding: 0.15rem 0.6rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
		cursor: pointer;
	}
	button.active {
		background: var(--accent);
		border-color: var(--accent);
		color: #fff;
	}
</style>
