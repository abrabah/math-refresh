<!--
	@component
	Lagrange multipliers. Move P along the constraint curve g = c (blue). The red curve is the
	level curve of f through P. At a constrained maximum or minimum the two curves touch,
	and ∇f is parallel to ∇g.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';
	import { contourLines, boardRanges, fmt } from './helpers.js';

	/** Every constraint here is an ellipse x = ax cos t, y = ay sin t. */
	const presets = [
		{
			label: 'xy on a circle',
			tex: 'f = xy,\\quad g = x^2 + y^2 = 4',
			f: (/** @type {number} */ x, /** @type {number} */ y) => x * y,
			gradf: (/** @type {number} */ x, /** @type {number} */ y) => [y, x],
			gradg: (/** @type {number} */ x, /** @type {number} */ y) => [2 * x, 2 * y],
			ax: 2,
			ay: 2,
			levels: [-6, -4, -3, -2, -1, -0.4, 0.4, 1, 2, 3, 4, 6]
		},
		{
			label: 'x + 2y on a circle',
			tex: 'f = x + 2y,\\quad g = x^2 + y^2 = 5',
			f: (/** @type {number} */ x, /** @type {number} */ y) => x + 2 * y,
			gradf: () => [1, 2],
			gradg: (/** @type {number} */ x, /** @type {number} */ y) => [2 * x, 2 * y],
			ax: Math.sqrt(5),
			ay: Math.sqrt(5),
			levels: [-9, -7, -5, -3, -1, 1, 3, 5, 7, 9]
		},
		{
			label: 'Distance on an ellipse',
			tex: 'f = x^2 + y^2,\\quad g = \\tfrac14 x^2 + y^2 = 1',
			f: (/** @type {number} */ x, /** @type {number} */ y) => x * x + y * y,
			gradf: (/** @type {number} */ x, /** @type {number} */ y) => [2 * x, 2 * y],
			gradg: (/** @type {number} */ x, /** @type {number} */ y) => [x / 2, 2 * y],
			ax: 2,
			ay: 1,
			levels: [0.25, 1, 2, 3, 4, 6, 8, 10]
		}
	];

	let choice = $state(0);
	let t = $state(20);
	const p = $derived(presets[choice]);
	const px = $derived(p.ax * Math.cos((t * Math.PI) / 180));
	const py = $derived(p.ay * Math.sin((t * Math.PI) / 180));
	const fv = $derived(p.f(px, py));
	const gf = $derived(p.gradf(px, py));
	const gg = $derived(p.gradg(px, py));
	// sine of the angle between the gradients: 0 when they are parallel
	const sinAngle = $derived((gf[0] * gg[1] - gf[1] * gg[0]) / (Math.hypot(gf[0], gf[1]) * Math.hypot(gg[0], gg[1]) || 1));
	const parallel = $derived(Math.abs(sinAngle) < 0.02);

	const R = 3.6;

	/** @param {any} board */
	function setup(board) {
		const bg = board.create('curve', [[0], [0]], { strokeColor: colors.gray, strokeWidth: 1, strokeOpacity: 0.6, highlight: false });
		bg.updateDataArray = function () {
			const [xr, yr] = boardRanges(board);
			const c = contourLines(presets[choice].f, xr, yr, presets[choice].levels, 80);
			this.dataX = c.x;
			this.dataY = c.y;
		};
		const constraint = board.create(
			'curve',
			[(/** @type {number} */ s) => presets[choice].ax * Math.cos(s), (/** @type {number} */ s) => presets[choice].ay * Math.sin(s), 0, 2 * Math.PI],
			{ strokeColor: colors.blue, strokeWidth: 3, highlight: false }
		);
		const P = board.create('glider', [px, py, constraint], { name: 'P', size: 5, color: colors.ink });
		P.on('drag', () => {
			const pr = presets[choice];
			t = ((Math.atan2(P.Y() / pr.ay, P.X() / pr.ax) * 180) / Math.PI + 360) % 360;
		});
		const level = board.create('curve', [[0], [0]], { strokeColor: colors.red, strokeWidth: 2.5, highlight: false });
		level.updateDataArray = function () {
			const pr = presets[choice];
			const [xr, yr] = boardRanges(board);
			const c = contourLines(pr.f, xr, yr, [pr.f(P.X(), P.Y())], 100);
			this.dataX = c.x;
			this.dataY = c.y;
		};
		/** unit-length arrow from P in the direction of grad(P) */
		const tip = (/** @type {(x: number, y: number) => number[]} */ grad, /** @type {number} */ k) =>
			board.create(
				'point',
				[
					() => {
						const [a, b] = grad(P.X(), P.Y());
						return P.X() + a / (Math.hypot(a, b) || 1);
					},
					() => {
						const [a, b] = grad(P.X(), P.Y());
						return P.Y() + b / (Math.hypot(a, b) || 1);
					}
				],
				{ visible: false, name: String(k) }
			);
		const tf = tip((x, y) => presets[choice].gradf(x, y), 1);
		const tg = tip((x, y) => presets[choice].gradg(x, y), 2);
		board.create('arrow', [P, tg], { strokeColor: colors.blue, strokeWidth: 3, lastArrow: { type: 2, size: 5 } });
		board.create('arrow', [P, tf], { strokeColor: colors.red, strokeWidth: 3, lastArrow: { type: 2, size: 5 } });
		board.create('text', [() => tf.X() + 0.08, () => tf.Y() + 0.12, '∇f'], { strokeColor: colors.red, fontSize: 15 });
		board.create('text', [() => tg.X() + 0.08, () => tg.Y() - 0.12, '∇g'], { strokeColor: colors.blue, fontSize: 15 });

		return () => {
			const pr = presets[choice];
			const s = (t * Math.PI) / 180;
			P.moveTo([pr.ax * Math.cos(s), pr.ay * Math.sin(s)]);
		};
	}
</script>

<JSXBoard bbox={[-R, R, R, -R]} height={420} keepAspectRatio {setup} deps={[choice, t]} caption="Blue: the constraint g = k. Grey: level curves of f. Red: the level curve through P. Arrows show the directions of ∇f and ∇g.">
	<div class="row">
		{#each presets as pr, i (pr.label)}
			<button class="btn small" class:ghost={i !== choice} onclick={() => (choice = i)}>{pr.label}</button>
		{/each}
	</div>
	<div class="formula"><Tex math={p.tex} /></div>
	<Slider label="t" tex bind:value={t} min={0} max={360} step={1} unit="°" />
	<div class="formula">
		<Tex math={`P = (${fmt(px)}, ${fmt(py)}),\\quad f(P) = ${fmt(fv, 3)}`} />
	</div>
	<div class="formula" class:hit={parallel}>
		<Tex math={`\\sin(\\text{angle between } \\nabla f \\text{ and } \\nabla g) = ${fmt(sinAngle, 3)}`} />
		{#if parallel}<strong>Parallel: a candidate for a max or min!</strong>{/if}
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
	}
	.hit {
		color: #2a9d8f;
	}
</style>
