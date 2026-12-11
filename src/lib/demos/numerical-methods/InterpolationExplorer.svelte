<!--
	@component
	Interpolation playground. "Free" mode: drag the data points and compare the single
	interpolating polynomial with a natural cubic spline. "Runge" mode: interpolate
	f(x) = 1/(1 + 25x²) at n+1 equispaced or Chebyshev nodes and watch the error.
-->
<script>
	import { JSXBoard, Slider, colors } from '#components';
	import { polyInterp, naturalSpline, linearInterp } from './interp.js';

	let { mode: initialMode = 'free' } = $props();

	let mode = $state(initialMode);
	let n = $state(10);
	let nodeType = $state('equi');
	let showPoly = $state(true);
	let showSpline = $state(true);
	let showLinear = $state(false);

	const runge = (/** @type {number} */ x) => 1 / (1 + 25 * x * x);

	/** @param {number} n @param {string} type */
	function rungeNodes(n, type) {
		const xs = [];
		for (let i = 0; i <= n; i++) xs.push(type === 'equi' ? -1 + (2 * i) / n : -Math.cos(((2 * i + 1) * Math.PI) / (2 * (n + 1))));
		return xs;
	}

	// Max errors for the Runge example (computed from n and node type only, so SSR-safe).
	const errors = $derived.by(() => {
		const xs = rungeNodes(n, nodeType);
		const ys = xs.map(runge);
		const p = polyInterp(xs, ys);
		const s = naturalSpline(xs, ys);
		let ep = 0;
		let es = 0;
		for (let k = 0; k <= 1000; k++) {
			const x = -1 + (2 * k) / 1000;
			ep = Math.max(ep, Math.abs(p(x) - runge(x)));
			const sv = s(x);
			if (Number.isFinite(sv)) es = Math.max(es, Math.abs(sv - runge(x)));
		}
		return { ep, es };
	});

	const freeStart = [
		[-4, 0.5],
		[-2.5, 2],
		[-1, 1.2],
		[0.5, 2.6],
		[2, 0.8],
		[3.5, 1.5]
	];

	/** @param {any} board */
	function setup(board) {
		/** @type {number[]} */ let xs = [];
		/** @type {number[]} */ let ys = [];
		let poly = (/** @type {number} */ x) => NaN;
		let spline = poly;
		let linear = poly;
		/** @type {any[]} */ let pts = [];
		let key = '';

		function refit() {
			const order = xs.map((_, i) => i).sort((i, j) => xs[i] - xs[j]);
			const sx = order.map((i) => xs[i]);
			const sy = order.map((i) => ys[i]);
			const distinct = sx.every((x, i) => i === 0 || x > sx[i - 1]);
			poly = distinct ? polyInterp(sx, sy) : () => NaN;
			spline = distinct ? naturalSpline(sx, sy) : () => NaN;
			linear = distinct ? linearInterp(sx, sy) : () => NaN;
		}

		const fGraph = board.create('functiongraph', [runge], { strokeColor: colors.gray, dash: 2, strokeWidth: 2 });
		const lGraph = board.create('functiongraph', [(/** @type {number} */ x) => linear(x)], { strokeColor: colors.green, strokeWidth: 1.5 });
		const pGraph = board.create('functiongraph', [(/** @type {number} */ x) => poly(x)], { strokeColor: colors.red, strokeWidth: 2.5 });
		const sGraph = board.create('functiongraph', [(/** @type {number} */ x) => spline(x)], { strokeColor: colors.blue, strokeWidth: 2.5 });

		function rebuild() {
			for (const p of pts) board.removeObject(p);
			pts = [];
			if (mode === 'free') {
				board.setBoundingBox([-5, 4, 5, -1.5], false);
				xs = freeStart.map((p) => p[0]);
				ys = freeStart.map((p) => p[1]);
				freeStart.forEach(([x, y], i) => {
					const P = board.create('point', [x, y], { name: '', size: 5, color: colors.ink });
					P.on('drag', () => {
						xs[i] = P.X();
						ys[i] = P.Y();
						refit();
					});
					pts.push(P);
				});
			} else {
				board.setBoundingBox([-1.15, 1.6, 1.15, -0.8], false);
				xs = rungeNodes(n, nodeType);
				ys = xs.map(runge);
				for (let i = 0; i < xs.length; i++)
					pts.push(board.create('point', [xs[i], ys[i]], { name: '', size: 3, color: colors.ink, fixed: true }));
			}
			refit();
		}

		function update() {
			board.suspendUpdate();
			const k = `${mode}|${n}|${nodeType}`;
			if (k !== key) {
				key = k;
				rebuild();
			}
			fGraph.setAttribute({ visible: mode === 'runge' });
			pGraph.setAttribute({ visible: showPoly });
			sGraph.setAttribute({ visible: showSpline });
			lGraph.setAttribute({ visible: showLinear });
			board.unsuspendUpdate();
		}
		update();
		return update;
	}
</script>

<JSXBoard bbox={[-5, 4, 5, -1.5]} height={380} {setup} deps={[mode, n, nodeType, showPoly, showSpline, showLinear]} caption="Red: the single interpolating polynomial. Blue: natural cubic spline. Green: piecewise linear. Grey dashed: the true function (Runge mode).">
	<div class="row">
		<span class="label">Mode</span>
		<button class:active={mode === 'free'} onclick={() => (mode = 'free')}>Free (drag the points)</button>
		<button class:active={mode === 'runge'} onclick={() => (mode = 'runge')}>Runge's function</button>
	</div>
	<div class="row">
		<span class="label">Show</span>
		<label><input type="checkbox" bind:checked={showPoly} /> <span style:color={colors.red}>polynomial</span></label>
		<label><input type="checkbox" bind:checked={showSpline} /> <span style:color={colors.blue}>cubic spline</span></label>
		<label><input type="checkbox" bind:checked={showLinear} /> <span style:color={colors.green}>piecewise linear</span></label>
	</div>
	{#if mode === 'runge'}
		<div class="row">
			<span class="label">Nodes</span>
			<button class:active={nodeType === 'equi'} onclick={() => (nodeType = 'equi')}>equally spaced</button>
			<button class:active={nodeType === 'cheb'} onclick={() => (nodeType = 'cheb')}>Chebyshev</button>
		</div>
		<Slider label="degree n" bind:value={n} min={2} max={20} step={1} />
		<div class="readout">
			max error on [−1, 1]: polynomial <b style:color={colors.red}>{errors.ep.toPrecision(3)}</b>
			· spline <b style:color={colors.blue}>{errors.es.toPrecision(3)}</b>
		</div>
	{/if}
</JSXBoard>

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
		min-width: 3.5rem;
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
	.readout {
		font-size: 0.9rem;
		margin-top: 0.3rem;
	}
</style>
