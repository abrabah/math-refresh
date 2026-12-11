<!--
	@component
	Euler's method (and optionally improved Euler / RK4) with a step-size slider, compared with
	the exact solution. Shows the error at the end of the interval for each method.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	const presets = [
		{
			name: "y' = y",
			tex: "y' = y,\\; y(0) = 1",
			f: (/** @type {number} */ t, /** @type {number} */ y) => y,
			exact: (/** @type {number} */ t) => Math.exp(t),
			y0: 1,
			T: 2,
			bbox: [-0.2, 8, 2.2, -0.6]
		},
		{
			name: "y' = cos t − y",
			tex: "y' = \\cos t - y,\\; y(0) = 0",
			f: (/** @type {number} */ t, /** @type {number} */ y) => Math.cos(t) - y,
			exact: (/** @type {number} */ t) => 0.5 * (Math.cos(t) + Math.sin(t) - Math.exp(-t)),
			y0: 0,
			T: 8,
			bbox: [-0.5, 1.2, 8.5, -1]
		},
		{
			name: "stiff: y' = −15y",
			tex: "y' = -15y,\\; y(0) = 1",
			f: (/** @type {number} */ t, /** @type {number} */ y) => -15 * y,
			exact: (/** @type {number} */ t) => Math.exp(-15 * t),
			y0: 1,
			T: 2,
			bbox: [-0.1, 1.6, 2.1, -1.6]
		}
	];

	let which = $state(0);
	let h = $state(0.25);
	let showHeun = $state(false);
	let showRK = $state(false);
	const pr = $derived(presets[which]);

	/** @param {'euler'|'heun'|'rk4'} method */
	function run(method) {
		const { f, y0, T } = pr;
		const n = Math.max(1, Math.round(T / h));
		const step = T / n;
		const ts = [0];
		const ys = [y0];
		let t = 0;
		let y = y0;
		for (let i = 0; i < n; i++) {
			if (method === 'euler') y = y + step * f(t, y);
			else if (method === 'heun') {
				const k1 = f(t, y);
				const k2 = f(t + step, y + step * k1);
				y = y + (step / 2) * (k1 + k2);
			} else {
				const k1 = f(t, y);
				const k2 = f(t + step / 2, y + (step / 2) * k1);
				const k3 = f(t + step / 2, y + (step / 2) * k2);
				const k4 = f(t + step, y + step * k3);
				y = y + (step / 6) * (k1 + 2 * k2 + 2 * k3 + k4);
			}
			t = (i + 1) * step;
			ts.push(t);
			ys.push(y);
		}
		return { ts, ys, n, err: Math.abs(y - pr.exact(T)) };
	}

	const euler = $derived(run('euler'));
	const heun = $derived(run('heun'));
	const rk4 = $derived(run('rk4'));

	/** @param {any} board */
	function setup(board) {
		board.create('functiongraph', [(/** @type {number} */ t) => pr.exact(t), () => 0, () => pr.T], {
			strokeColor: colors.ink,
			strokeWidth: 2
		});
		/** @param {() => {ts: number[], ys: number[]}} get @param {string} color @param {() => boolean} on */
		const poly = (get, color, on) => {
			const c = board.create('curve', [[0], [0]], {
				strokeColor: color,
				strokeWidth: 2.2,
				fixed: true,
				highlight: false
			});
			c.updateDataArray = function () {
				const d = get();
				this.dataX = on() ? d.ts : [];
				this.dataY = on() ? d.ys : [];
			};
			return c;
		};
		poly(
			() => euler,
			colors.red,
			() => true
		);
		poly(
			() => heun,
			colors.green,
			() => showHeun
		);
		poly(
			() => rk4,
			colors.purple,
			() => showRK
		);
		// dots at the Euler nodes
		const dots = board.create('curve', [[0], [0]], {
			strokeColor: colors.red,
			strokeWidth: 6,
			fixed: true,
			highlight: false,
			lineCap: 'round'
		});
		dots.updateDataArray = function () {
			const X = [];
			const Y = [];
			const dx = (pr.bbox[2] - pr.bbox[0]) * 0.002;
			for (let i = 0; i < euler.ts.length && euler.ts.length <= 120; i++) {
				X.push(euler.ts[i] - dx, euler.ts[i] + dx, NaN);
				Y.push(euler.ys[i], euler.ys[i], NaN);
			}
			this.dataX = X;
			this.dataY = Y;
		};
	}

	/** @param {number} i */
	function choose(i) {
		which = i;
	}
</script>

<div class="bar">
	{#each presets as p, i (i)}
		<button class:active={i === which} onclick={() => choose(i)}>{p.name}</button>
	{/each}
</div>
{#key which}
	<JSXBoard
		bbox={pr.bbox}
		height={340}
		{setup}
		deps={[h, showHeun, showRK]}
		caption="Black: exact solution. Red: Euler. Green: improved Euler (Heun). Purple: RK4."
	>
		<div class="eq"><Tex math={pr.tex} /></div>
		<Slider label="step h" bind:value={h} min={0.02} max={0.5} step={0.01} />
		<div class="row">
			<label><input type="checkbox" bind:checked={showHeun} /> improved Euler</label>
			<label><input type="checkbox" bind:checked={showRK} /> RK4</label>
		</div>
		<div class="row errs">
			<span>{euler.n} steps. Error at t = {pr.T}:</span>
			<span style:color={colors.red}>Euler {euler.err.toExponential(2)}</span>
			{#if showHeun}<span style:color={colors.green}>Heun {heun.err.toExponential(2)}</span>{/if}
			{#if showRK}<span style:color={colors.purple}>RK4 {rk4.err.toExponential(2)}</span>{/if}
		</div>
	</JSXBoard>
{/key}

<style>
	.bar {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-top: 1.5rem;
		font-family: var(--font-ui);
		font-size: 0.9rem;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
		font-size: 0.9rem;
		margin-top: 0.3rem;
	}
	.errs {
		font-family: var(--font-mono);
		font-size: 0.85rem;
	}
	button {
		padding: 0.2rem 0.7rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
		cursor: pointer;
		font: inherit;
	}
	button.active {
		border-color: var(--accent);
		background: color-mix(in srgb, var(--accent) 12%, transparent);
	}
</style>
