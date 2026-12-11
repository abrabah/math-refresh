<!--
	@component
	Visualise quadrature rules: the shaded shapes are what each rule actually integrates.
	Choose a rule and the number of subintervals n; the readout compares with the exact integral.
-->
<script>
	import { JSXBoard, Slider, colors } from '#components';
	import { leftRule, midpointRule, trapezoidRule, simpsonRule, gaussRule, gaussLegendre } from './quad.js';
	import { quadFunctions } from './quadFunctions.js';

	let { rule: initialRule = 'trapezoid' } = $props();

	let rule = $state(initialRule);
	let fi = $state(0);
	let n = $state(4);

	const rules = [
		['left', 'Left Riemann'],
		['midpoint', 'Midpoint'],
		['trapezoid', 'Trapezoid'],
		['simpson', 'Simpson'],
		['gauss', 'Gauss–Legendre']
	];

	const F = $derived(quadFunctions[fi]);
	// Simpson needs an even number of subintervals
	const nEff = $derived(rule === 'simpson' && n % 2 ? n + 1 : n);
	const approx = $derived.by(() => {
		const { f, a, b } = F;
		if (rule === 'left') return leftRule(f, a, b, nEff);
		if (rule === 'midpoint') return midpointRule(f, a, b, nEff);
		if (rule === 'trapezoid') return trapezoidRule(f, a, b, nEff);
		if (rule === 'simpson') return simpsonRule(f, a, b, nEff);
		return gaussRule(f, a, b, nEff);
	});
	const evals = $derived(rule === 'left' || rule === 'midpoint' || rule === 'gauss' ? nEff : nEff + 1);
	const err = $derived(approx - F.exact);

	/** @param {any} board */
	function setup(board) {
		const graph = board.create('functiongraph', [(/** @type {number} */ x) => F.f(x), () => F.a, () => F.b], { strokeColor: colors.blue, strokeWidth: 2.5 });
		/** @type {any[]} */
		let drawn = [];
		let lastFi = -1;

		function update() {
			board.suspendUpdate();
			if (lastFi !== fi) {
				lastFi = fi;
				board.setBoundingBox(F.bbox, false);
			}
			for (const el of drawn) board.removeObject(el);
			drawn = [];
			const { f, a, b } = F;
			const h = (b - a) / nEff;
			const style = { fillColor: colors.orange, fillOpacity: 0.3, strokeColor: colors.orange, strokeWidth: 1.2, highlight: false, fixed: true };
			/** @param {number[]} xs @param {number[]} ys */
			const shape = (xs, ys) => drawn.push(board.create('curve', [xs, ys], style));
			/** @param {number} x @param {number} y */
			const dot = (x, y) => drawn.push(board.create('point', [x, y], { name: '', size: 2.5, color: colors.red, fixed: true, highlight: false }));
			if (rule === 'left' || rule === 'midpoint') {
				for (let i = 0; i < nEff; i++) {
					const x0 = a + i * h;
					const xs = rule === 'left' ? x0 : x0 + h / 2;
					const y = f(xs);
					shape([x0, x0, x0 + h, x0 + h, x0], [0, y, y, 0, 0]);
					dot(xs, y);
				}
			} else if (rule === 'trapezoid') {
				for (let i = 0; i < nEff; i++) {
					const x0 = a + i * h;
					shape([x0, x0, x0 + h, x0 + h, x0], [0, f(x0), f(x0 + h), 0, 0]);
					dot(x0, f(x0));
				}
				dot(b, f(b));
			} else if (rule === 'simpson') {
				for (let i = 0; i < nEff; i += 2) {
					const x0 = a + i * h;
					const [y0, y1, y2] = [f(x0), f(x0 + h), f(x0 + 2 * h)];
					const xs = [x0];
					const ys = [0];
					for (let k = 0; k <= 30; k++) {
						const t = (2 * k) / 30; // 0..2 in units of h
						xs.push(x0 + t * h);
						// Lagrange parabola through t = 0, 1, 2
						ys.push((y0 * (t - 1) * (t - 2)) / 2 - y1 * t * (t - 2) + (y2 * t * (t - 1)) / 2);
					}
					xs.push(x0 + 2 * h, x0);
					ys.push(0, 0);
					shape(xs, ys);
					dot(x0, y0);
					dot(x0 + h, y1);
				}
				dot(b, f(b));
			} else {
				const { x, w } = gaussLegendre(nEff);
				const order = x.map((_, i) => i).sort((i, j) => x[i] - x[j]);
				let left = a;
				for (const i of order) {
					const xi = (a + b) / 2 + ((b - a) / 2) * x[i];
					const width = ((b - a) / 2) * w[i];
					const y = f(xi);
					shape([left, left, left + width, left + width, left], [0, y, y, 0, 0]);
					dot(xi, y);
					left += width;
				}
			}
			graph.setAttribute({});
			board.unsuspendUpdate();
		}
		update();
		return update;
	}
</script>

<JSXBoard bbox={quadFunctions[0].bbox} height={340} {setup} deps={[rule, fi, nEff]} caption="The shaded area is what the rule computes; red dots are where f is evaluated. For Gauss–Legendre, each bar's width is the weight of its node.">
	<div class="row">
		<span class="label">Rule</span>
		{#each rules as [id, name]}
			<button class:active={rule === id} onclick={() => (rule = id)}>{name}</button>
		{/each}
	</div>
	<div class="row">
		<span class="label">∫ f =</span>
		<select value={fi} onchange={(e) => (fi = Number(e.currentTarget.value))}>
			{#each quadFunctions as q, i}<option value={i}>{q.label}</option>{/each}
		</select>
	</div>
	<Slider label={rule === 'gauss' ? 'points n' : 'subintervals n'} bind:value={n} min={1} max={24} step={1} />
	<div class="readout">
		<span>approx <b>{approx.toFixed(10)}</b></span>
		<span>exact <b>{F.exact.toFixed(10)}</b></span>
		<span>error <b style:color={colors.red}>{err === 0 ? '0' : err.toExponential(2)}</b></span>
		<span>f evaluations <b>{evals}</b>{#if rule === 'simpson' && n % 2}&nbsp;(n rounded up to {nEff}){/if}</span>
	</div>
</JSXBoard>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem;
		margin: 0.25rem 0;
		font-size: 0.9rem;
	}
	.label {
		font-weight: 600;
		min-width: 3rem;
	}
	button,
	select {
		font: inherit;
		font-size: 0.85rem;
		padding: 0.15rem 0.55rem;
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
	.readout {
		display: flex;
		flex-wrap: wrap;
		gap: 1.2rem;
		margin-top: 0.4rem;
		font-family: var(--font-mono);
		font-size: 0.85rem;
	}
</style>
