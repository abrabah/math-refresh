<!--
	@component
	Setting up limits for a double integral over a general region. Sweep a vertical line
	(dy first) or a horizontal line (dx first) across the region: where the line enters and
	leaves the region gives the limits of the inner integral.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';
	import { linspace, fmt } from './helpers.js';

	const presets = [
		{
			label: 'Parabola and line',
			xr: [0, 2],
			yr: [0, 4],
			g1: (/** @type {number} */ x) => x * x,
			g2: (/** @type {number} */ x) => 2 * x,
			h1: (/** @type {number} */ y) => y / 2,
			h2: (/** @type {number} */ y) => Math.sqrt(y),
			g1tex: 'x^2',
			g2tex: '2x',
			h1tex: 'y/2',
			h2tex: '\\sqrt{y}',
			bbox: [-0.8, 4.6, 3, -0.6]
		},
		{
			label: 'Triangle',
			xr: [0, 2],
			yr: [0, 2],
			g1: () => 0,
			g2: (/** @type {number} */ x) => x,
			h1: (/** @type {number} */ y) => y,
			h2: () => 2,
			g1tex: '0',
			g2tex: 'x',
			h1tex: 'y',
			h2tex: '2',
			bbox: [-0.6, 2.6, 2.8, -0.6]
		},
		{
			label: 'Quarter disc',
			xr: [0, 2],
			yr: [0, 2],
			g1: () => 0,
			g2: (/** @type {number} */ x) => Math.sqrt(Math.max(0, 4 - x * x)),
			h1: () => 0,
			h2: (/** @type {number} */ y) => Math.sqrt(Math.max(0, 4 - y * y)),
			g1tex: '0',
			g2tex: '\\sqrt{4 - x^2}',
			h1tex: '0',
			h2tex: '\\sqrt{4 - y^2}',
			bbox: [-0.6, 2.6, 2.8, -0.6]
		}
	];

	let choice = $state(0);
	let vertical = $state(true);
	let s = $state(0.4); // fraction of the way across the region, 0..1
	const p = $derived(presets[choice]);
	const x0 = $derived(p.xr[0] + s * (p.xr[1] - p.xr[0]));
	const y0 = $derived(p.yr[0] + s * (p.yr[1] - p.yr[0]));

	/** @param {any} board */
	function setup(board) {
		const region = board.create('curve', [[0], [0]], { strokeColor: colors.blue, strokeWidth: 2, fillColor: colors.blue, fillOpacity: 0.18, highlight: false });
		region.updateDataArray = function () {
			const pr = presets[choice];
			const xs = linspace(pr.xr[0], pr.xr[1], 120);
			this.dataX = [...xs, ...[...xs].reverse(), xs[0]];
			this.dataY = [...xs.map(pr.g1), ...[...xs].reverse().map(pr.g2), pr.g1(xs[0])];
		};
		// the sweeping line, drawn in full (dashed) and inside the region (solid)
		const full = board.create('curve', [[0], [0]], { strokeColor: colors.gray, dash: 2, strokeWidth: 1.5, highlight: false });
		full.updateDataArray = function () {
			if (vertical) {
				this.dataX = [x0, x0];
				this.dataY = [-10, 10];
			} else {
				this.dataX = [-10, 10];
				this.dataY = [y0, y0];
			}
		};
		const inside = board.create('curve', [[0], [0]], { strokeColor: colors.red, strokeWidth: 4, highlight: false });
		inside.updateDataArray = function () {
			const pr = presets[choice];
			if (vertical) {
				this.dataX = [x0, x0];
				this.dataY = [pr.g1(x0), pr.g2(x0)];
			} else {
				this.dataX = [pr.h1(y0), pr.h2(y0)];
				this.dataY = [y0, y0];
			}
		};
		board.create('point', [() => (vertical ? x0 : presets[choice].h1(y0)), () => (vertical ? presets[choice].g1(x0) : y0)], {
			name: 'in',
			color: colors.green,
			fixed: true,
			size: 4
		});
		board.create('point', [() => (vertical ? x0 : presets[choice].h2(y0)), () => (vertical ? presets[choice].g2(x0) : y0)], {
			name: 'out',
			color: colors.purple,
			fixed: true,
			size: 4
		});
		return () => {
			const b = presets[choice].bbox;
			board.setBoundingBox(b, false);
		};
	}
</script>

<JSXBoard bbox={presets[0].bbox} height={360} {setup} deps={[choice, vertical, s]} caption="The red segment is where the sweeping line meets the region. Its ends give the limits of the inner integral; the sweep range gives the outer limits.">
	<div class="row">
		{#each presets as pr, i (pr.label)}
			<button class="btn small" class:ghost={i !== choice} onclick={() => (choice = i)}>{pr.label}</button>
		{/each}
		<span class="sep"></span>
		<button class="btn small" class:ghost={!vertical} onclick={() => (vertical = true)}>Vertical lines (dy dx)</button>
		<button class="btn small" class:ghost={vertical} onclick={() => (vertical = false)}>Horizontal lines (dx dy)</button>
	</div>
	<Slider label={'\\text{sweep}'} tex bind:value={s} min={0} max={1} step={0.01} />
	<div class="formula">
		{#if vertical}
			<Tex math={`x = ${fmt(x0)}:\\quad ${p.g1tex} = ${fmt(p.g1(x0))} \\le y \\le ${fmt(p.g2(x0))} = ${p.g2tex}`} />
			<Tex display math={`\\iint_D f\\,dA = \\int_{${p.xr[0]}}^{${p.xr[1]}} \\int_{${p.g1tex}}^{${p.g2tex}} f(x,y)\\,dy\\,dx`} />
		{:else}
			<Tex math={`y = ${fmt(y0)}:\\quad ${p.h1tex} = ${fmt(p.h1(y0))} \\le x \\le ${fmt(p.h2(y0))} = ${p.h2tex}`} />
			<Tex display math={`\\iint_D f\\,dA = \\int_{${p.yr[0]}}^{${p.yr[1]}} \\int_{${p.h1tex}}^{${p.h2tex}} f(x,y)\\,dx\\,dy`} />
		{/if}
	</div>
</JSXBoard>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		align-items: center;
		margin-bottom: 0.4rem;
	}
	.sep {
		width: 0.8rem;
	}
	.formula {
		margin: 0.3rem 0;
		font-size: 0.95rem;
	}
</style>
