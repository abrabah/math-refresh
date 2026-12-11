<!--
	@component
	Slope field for y' = f(x, y). Click anywhere to drop an initial condition; the solution
	through it is integrated forwards and backwards with RK4. Drag the dots to move them.

	<SlopeField presets={[{ tex: "y' = y - x", f: (x, y) => y - x }]} />

	presets: [{ tex, f, start? }] (buttons appear when there is more than one; start is used for the first preset)
-->
<script>
	import { JSXBoard, Tex, colors, series } from '#components';
	import { slopeFieldData, solveScalar } from './ode.js';

	let {
		presets = [
			{ tex: "y' = y - x", f: (/** @type {number} */ x, /** @type {number} */ y) => y - x }
		],
		bbox = [-4, 4, 4, -4],
		start = [[0, 0.5]],
		height = 380,
		caption = 'Click to drop an initial condition. Drag the dots to move them.'
	} = $props();

	let which = $state(0);
	let count = $state(0); // bumps when points are added or removed
	const preset = $derived(presets[which]);

	/** @type {any} */ let board;
	/** @type {any[]} */ let pts = [];

	/** @param {number} x @param {number} y */
	function addPoint(x, y) {
		if (!board) return;
		const P = board.create('point', [x, y], {
			name: '',
			size: 4,
			color: series[pts.length % series.length],
			showInfobox: false
		});
		pts.push(P);
		count++;
	}

	function clear() {
		for (const P of pts) board?.removeObject(P);
		pts = [];
		count++;
		board?.update();
	}

	/** @param {any} b */
	function setup(b) {
		board = b;
		const field = b.create('curve', [[0], [0]], {
			strokeColor: colors.gray,
			strokeWidth: 1.2,
			fixed: true,
			highlight: false
		});
		field.updateDataArray = function () {
			const d = slopeFieldData(preset.f, bbox);
			this.dataX = d.X;
			this.dataY = d.Y;
		};
		// one curve per colour slot, holding the solution through the matching point
		const curves = series.map((c) =>
			b.create('curve', [[0], [0]], {
				strokeColor: c,
				strokeWidth: 2.5,
				fixed: true,
				highlight: false
			})
		);
		curves.forEach((curve, k) => {
			curve.updateDataArray = function () {
				/** @type {number[]} */ const X = [];
				/** @type {number[]} */ const Y = [];
				pts.forEach((P, i) => {
					if (i % series.length !== k) return;
					const x0 = P.X();
					const y0 = P.Y();
					const span = (bbox[2] - bbox[0]) * 1.1;
					const lim = 20 * (bbox[1] - bbox[3]);
					const fwd = solveScalar(preset.f, x0, y0, x0 + span, { steps: 500, limit: lim });
					const bwd = solveScalar(preset.f, x0, y0, x0 - span, { steps: 500, limit: lim });
					X.push(...bwd.t.reverse(), ...fwd.t.slice(1), NaN);
					Y.push(...bwd.y.reverse(), ...fwd.y.slice(1), NaN);
				});
				this.dataX = X;
				this.dataY = Y;
			};
		});
		b.on('down', (/** @type {any} */ e) => {
			if (b.mode !== b.BOARD_MODE_NONE) return; // dragging an existing point
			if (b.downObjects?.some((/** @type {any} */ o) => o.elType === 'point')) return;
			const [x, y] = b.getUsrCoordsOfMouse(e);
			addPoint(x, y);
			b.update();
		});
		for (const [x, y] of preset.start ?? start) addPoint(x, y);
		b.update();
	}

	/** @param {number} i */
	function choose(i) {
		which = i;
	}
</script>

<JSXBoard {bbox} {height} {setup} deps={[which, count]} {caption}>
	<div class="bar">
		<span class="eq"><Tex math={preset.tex} /></span>
		{#if presets.length > 1}
			{#each presets as p, i (i)}
				<button class:active={i === which} onclick={() => choose(i)}><Tex math={p.tex} /></button>
			{/each}
		{/if}
		<button class="clear" onclick={clear}>Clear curves</button>
	</div>
</JSXBoard>

<style>
	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.9rem;
	}
	.eq {
		font-weight: 600;
		margin-right: auto;
	}
	button {
		padding: 0.2rem 0.6rem;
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
	.clear {
		color: var(--text-muted);
	}
</style>
