<!--
	@component
	A contour map with its gradient field. Drag P and turn the unit vector u:
	the directional derivative D_u f = ∇f · u is largest when u points along ∇f,
	zero when u is tangent to the level curve, and most negative when u points against ∇f.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';
	import { contourLines, fieldArrows, boardRanges, fmt } from './helpers.js';

	const presets = [
		{
			label: 'Hill',
			tex: 'f(x,y) = 6 - \\tfrac12 x^2 - y^2',
			f: (/** @type {number} */ x, /** @type {number} */ y) => 6 - x * x / 2 - y * y,
			grad: (/** @type {number} */ x, /** @type {number} */ y) => [-x, -2 * y],
			levels: [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 5.75]
		},
		{
			label: 'Saddle',
			tex: 'f(x,y) = xy',
			f: (/** @type {number} */ x, /** @type {number} */ y) => x * y,
			grad: (/** @type {number} */ x, /** @type {number} */ y) => [y, x],
			levels: [-8, -6, -4, -3, -2, -1, -0.4, 0, 0.4, 1, 2, 3, 4, 6, 8]
		},
		{
			label: 'Two peaks',
			tex: 'f(x,y) = 3e^{-(x-1)^2 - y^2} + 2e^{-(x+1.2)^2 - (y-0.8)^2}',
			f: (/** @type {number} */ x, /** @type {number} */ y) => 3 * Math.exp(-((x - 1) ** 2) - y * y) + 2 * Math.exp(-((x + 1.2) ** 2) - (y - 0.8) ** 2),
			grad: (/** @type {number} */ x, /** @type {number} */ y) => {
				const e1 = 3 * Math.exp(-((x - 1) ** 2) - y * y);
				const e2 = 2 * Math.exp(-((x + 1.2) ** 2) - (y - 0.8) ** 2);
				return [-2 * (x - 1) * e1 - 2 * (x + 1.2) * e2, -2 * y * e1 - 2 * (y - 0.8) * e2];
			},
			levels: [0.1, 0.3, 0.6, 0.9, 1.2, 1.5, 1.8, 2.1, 2.4, 2.7]
		}
	];

	let choice = $state(0);
	let px = $state(1.5);
	let py = $state(1);
	let theta = $state(0);
	const p = $derived(presets[choice]);
	const g = $derived(p.grad(px, py));
	const gnorm = $derived(Math.hypot(g[0], g[1]));
	const u = $derived([Math.cos((theta * Math.PI) / 180), Math.sin((theta * Math.PI) / 180)]);
	const Du = $derived(g[0] * u[0] + g[1] * u[1]);

	const R = 3.2;

	/** @param {any} board */
	function setup(board) {
		const levels = board.create('curve', [[0], [0]], { strokeColor: colors.gray, strokeWidth: 1.3, highlight: false });
		levels.updateDataArray = function () {
			const [xr, yr] = boardRanges(board);
			const c = contourLines(presets[choice].f, xr, yr, presets[choice].levels, 90);
			this.dataX = c.x;
			this.dataY = c.y;
		};
		const field = board.create('curve', [[0], [0]], { strokeColor: colors.orange, strokeWidth: 1.1, strokeOpacity: 0.6, highlight: false });
		field.updateDataArray = function () {
			const pr = presets[choice];
			const [xr, yr] = boardRanges(board);
			const a = fieldArrows((x, y) => /** @type {[number, number]} */ (pr.grad(x, y)), xr, yr, { step: 0.5, fill: 0.8 });
			this.dataX = a.x;
			this.dataY = a.y;
		};
		const P = board.create('point', [px, py], { name: 'P', size: 5, color: colors.blue });
		P.on('drag', () => {
			px = P.X();
			py = P.Y();
		});
		// gradient, drawn with its true length but capped at 2.5 so it stays on screen
		const gradTip = board.create('point', [
			() => {
				const [gx, gy] = presets[choice].grad(P.X(), P.Y());
				const n = Math.hypot(gx, gy);
				return P.X() + (n > 2.5 ? (2.5 * gx) / n : gx);
			},
			() => {
				const [gx, gy] = presets[choice].grad(P.X(), P.Y());
				const n = Math.hypot(gx, gy);
				return P.Y() + (n > 2.5 ? (2.5 * gy) / n : gy);
			}
		], { visible: false });
		board.create('arrow', [P, gradTip], { strokeColor: colors.red, strokeWidth: 3, lastArrow: { type: 2, size: 5 } });
		const uTip = board.create('point', [() => P.X() + Math.cos((theta * Math.PI) / 180), () => P.Y() + Math.sin((theta * Math.PI) / 180)], {
			visible: false
		});
		board.create('arrow', [P, uTip], { strokeColor: colors.purple, strokeWidth: 3, lastArrow: { type: 2, size: 5 } });
		board.create('text', [() => uTip.X() + 0.1, () => uTip.Y() + 0.1, 'u'], { strokeColor: colors.purple, fontSize: 15 });
		board.create('text', [() => gradTip.X() + 0.1, () => gradTip.Y() - 0.15, '∇f'], { strokeColor: colors.red, fontSize: 15 });
	}

	function alongGradient() {
		theta = Math.round(((Math.atan2(g[1], g[0]) * 180) / Math.PI + 360) % 360);
	}
</script>

<JSXBoard bbox={[-R, R, R, -R]} height={420} keepAspectRatio {setup} deps={[choice, theta]} caption="Grey: level curves. Orange: the gradient field. Drag P; the red arrow is ∇f at P, the purple arrow is the unit vector u.">
	<div class="row">
		{#each presets as pr, i (pr.label)}
			<button class="btn small" class:ghost={i !== choice} onclick={() => (choice = i)}>{pr.label}</button>
		{/each}
		<button class="btn small ghost" onclick={alongGradient}>Point u along ∇f</button>
	</div>
	<div class="formula"><Tex math={p.tex} /></div>
	<Slider label="\theta" tex bind:value={theta} min={0} max={360} step={1} unit="°" />
	<div class="formula">
		<Tex math={`\\nabla f(${fmt(px)}, ${fmt(py)}) = (${fmt(g[0])}, ${fmt(g[1])}),\\quad |\\nabla f| = ${fmt(gnorm)}`} />
	</div>
	<div class="formula">
		<Tex math={`D_{\\mathbf u} f = \\nabla f \\cdot \\mathbf u = (${fmt(g[0])})(${fmt(u[0])}) + (${fmt(g[1])})(${fmt(u[1])}) = ${fmt(Du, 3)}`} />
	</div>
</JSXBoard>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-bottom: 0.4rem;
	}
	.formula {
		margin: 0.3rem 0;
		font-size: 0.95rem;
		overflow-x: auto;
	}
</style>
