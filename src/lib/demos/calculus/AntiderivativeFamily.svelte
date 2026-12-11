<!--
	@component
	A slope field for dy/dx = f(x) with the whole family of antiderivatives F(x) + C.
	Drag the point P (an initial condition) to pick out the one antiderivative through it.
-->
<script>
	import { JSXBoard, Tex, colors } from '#components';

	const options = [
		{ name: '2x', f: (/** @type {number} */ x) => 2 * x, F: (/** @type {number} */ x) => x * x, ftex: '2x', Ftex: 'x^2' },
		{ name: 'cos x', f: Math.cos, F: Math.sin, ftex: '\\cos x', Ftex: '\\sin x' },
		{ name: '3x² − 3', f: (/** @type {number} */ x) => 3 * x * x - 3, F: (/** @type {number} */ x) => x ** 3 - 3 * x, ftex: '3x^2 - 3', Ftex: 'x^3 - 3x' },
		{ name: '1 − x/2', f: (/** @type {number} */ x) => 1 - x / 2, F: (/** @type {number} */ x) => x - (x * x) / 4, ftex: '1 - \\tfrac{x}{2}', Ftex: 'x - \\tfrac{x^2}{4}' }
	];

	let k = $state(0);
	let showFamily = $state(true);
	let px = $state(1);
	let py = $state(2);

	const opt = $derived(options[k]);
	const C = $derived(py - opt.F(px));
	const fmt = (/** @type {number} */ v) => (Math.abs(v) < 0.005 ? '0' : v.toFixed(2));
	const withC = $derived(Math.abs(C) < 0.005 ? '' : C > 0 ? ` + ${C.toFixed(2)}` : ` - ${Math.abs(C).toFixed(2)}`);

	/** @param {any} board */
	function setup(board) {
		const f = (/** @type {number} */ x) => options[k].f(x);
		const F = (/** @type {number} */ x) => options[k].F(x);

		// slope field: short segments with slope f(x) at grid points
		for (let x = -4; x <= 4.001; x += 0.5) {
			for (let y = -5; y <= 5.001; y += 1) {
				const half = () => 0.17 / Math.sqrt(1 + (f(x) / 2.5) ** 2);
				board.create(
					'segment',
					[
						[() => x - half(), () => y - f(x) * half()],
						[() => x + half(), () => y + f(x) * half()]
					],
					{ strokeColor: colors.gray, strokeWidth: 1.2, strokeOpacity: 0.7, fixed: true, highlight: false }
				);
			}
		}

		// faint members of the family F(x) + c
		const family = /** @type {any[]} */ ([]);
		for (let c = -6; c <= 6; c += 1.5) {
			family.push(board.create('functiongraph', [(/** @type {number} */ x) => F(x) + c], {
				strokeColor: colors.blue,
				strokeWidth: 1.2,
				strokeOpacity: 0.3,
				highlight: false
			}));
		}

		const P = board.create('point', [1, 2], { name: 'P', size: 5, color: colors.red });
		P.on('drag', () => {
			px = P.X();
			py = P.Y();
		});
		board.create('functiongraph', [(/** @type {number} */ x) => F(x) + (P.Y() - F(P.X()))], { strokeColor: colors.red, strokeWidth: 3, highlight: false });

		// called again whenever `deps` change
		return () => family.forEach((c) => c.setAttribute({ visible: showFamily }));
	}
</script>

<JSXBoard bbox={[-4.5, 6, 4.5, -6]} height={380} {setup} deps={[k, showFamily]} caption="Grey dashes show the slope f(x) at each point. Every curve that follows them is an antiderivative. Drag P to choose the one through a given point.">
	<div class="row">
		<span class="label">f(x) =</span>
		{#each options as o, i (o.name)}
			<button class="btn small" class:primary={k === i} onclick={() => (k = i)}>{o.name}</button>
		{/each}
		<label class="toggle"><input type="checkbox" bind:checked={showFamily} /> show family</label>
	</div>
	<div class="readout">
		<Tex math={`f(x) = ${opt.ftex}, \\quad F(x) = ${opt.Ftex} + C`} />
		<span class="target"><Tex math={`P = (${fmt(px)},\\ ${fmt(py)}) \\Rightarrow C = ${fmt(C)}, \\quad y = ${opt.Ftex}${withC}`} /></span>
	</div>
</JSXBoard>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem;
		font-size: 0.9rem;
	}
	.label {
		font-weight: 600;
	}
	.toggle {
		margin-left: auto;
		display: flex;
		align-items: center;
		gap: 0.3rem;
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.6rem 1rem;
		margin-top: 0.5rem;
		font-size: 0.95rem;
	}
	.target {
		color: #e05d5d;
	}
</style>
