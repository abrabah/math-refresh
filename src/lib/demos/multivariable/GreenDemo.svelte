<!--
	@component
	Green's theorem, checked numerically. Drag the centre of the circle and change its radius.
	The circulation around the circle equals the integral of the curl over the disc, and the
	outward flux equals the integral of the divergence.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';
	import { fieldArrows, boardRanges, simpson, fmt } from './helpers.js';

	const presets = [
		{
			label: 'Rotation',
			tex: '\\mathbf F = (-y,\\ x)',
			F: (/** @type {number} */ x, /** @type {number} */ y) => [-y, x],
			curl: () => 2,
			div: () => 0
		},
		{
			label: 'Source',
			tex: '\\mathbf F = (x,\\ y)',
			F: (/** @type {number} */ x, /** @type {number} */ y) => [x, y],
			curl: () => 0,
			div: () => 2
		},
		{
			label: 'Shear',
			tex: '\\mathbf F = (y,\\ 0)',
			F: (/** @type {number} */ x, /** @type {number} */ y) => [y, 0],
			curl: () => -1,
			div: () => 0
		},
		{
			label: 'Mixed',
			tex: '\\mathbf F = (x - y^2,\\ xy)',
			F: (/** @type {number} */ x, /** @type {number} */ y) => [x - y * y, x * y],
			curl: (/** @type {number} */ x, /** @type {number} */ y) => 3 * y,
			div: (/** @type {number} */ x) => 1 + x
		}
	];

	let choice = $state(0);
	let cx = $state(0.5);
	let cy = $state(0.3);
	let R = $state(1.2);
	const p = $derived(presets[choice]);

	const results = $derived.by(() => {
		const circ = simpson(
			(t) => {
				const [u, v] = p.F(cx + R * Math.cos(t), cy + R * Math.sin(t));
				return u * -R * Math.sin(t) + v * R * Math.cos(t);
			},
			0,
			2 * Math.PI,
			200
		);
		const flux = simpson(
			(t) => {
				const [u, v] = p.F(cx + R * Math.cos(t), cy + R * Math.sin(t));
				return u * R * Math.cos(t) + v * R * Math.sin(t);
			},
			0,
			2 * Math.PI,
			200
		);
		/** ∬ over the disc, in polar coordinates around the centre @param {(x: number, y: number) => number} g */
		const disc = (g) =>
			simpson((rho) => rho * simpson((t) => g(cx + rho * Math.cos(t), cy + rho * Math.sin(t)), 0, 2 * Math.PI, 40), 0, R, 40);
		return { circ, flux, curlInt: disc(p.curl), divInt: disc(p.div) };
	});

	/** @param {any} board */
	function setup(board) {
		const field = board.create('curve', [[0], [0]], { strokeColor: colors.orange, strokeWidth: 1.2, strokeOpacity: 0.75, highlight: false });
		field.updateDataArray = function () {
			const [xr, yr] = boardRanges(board);
			const a = fieldArrows((x, y) => /** @type {[number, number]} */ (presets[choice].F(x, y)), xr, yr, { step: 0.5, fill: 0.8 });
			this.dataX = a.x;
			this.dataY = a.y;
		};
		const C = board.create('point', [cx, cy], { name: '', size: 4, color: colors.ink });
		C.on('drag', () => {
			cx = C.X();
			cy = C.Y();
		});
		board.create('circle', [C, () => R], { strokeColor: colors.blue, strokeWidth: 3, fillColor: colors.blue, fillOpacity: 0.1, highlight: false });
		// counter-clockwise direction markers
		for (const t0 of [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2]) {
			const a = board.create('point', [() => C.X() + R * Math.cos(t0), () => C.Y() + R * Math.sin(t0)], { visible: false });
			const b = board.create('point', [() => C.X() + R * Math.cos(t0 + 0.1), () => C.Y() + R * Math.sin(t0 + 0.1)], { visible: false });
			board.create('arrow', [a, b], { strokeColor: colors.blue, strokeWidth: 3, lastArrow: { type: 2, size: 9 } });
		}
	}
</script>

<JSXBoard bbox={[-3.3, 3.3, 3.3, -3.3]} height={420} keepAspectRatio {setup} deps={[choice, R]} caption="Drag the centre of the circle. The boundary is traversed counter-clockwise (positive orientation).">
	<div class="row">
		{#each presets as pr, i (pr.label)}
			<button class="btn small" class:ghost={i !== choice} onclick={() => (choice = i)}>{pr.label}</button>
		{/each}
	</div>
	<div class="formula"><Tex math={p.tex} /></div>
	<Slider label={'\\text{radius}'} tex bind:value={R} min={0.1} max={2} step={0.05} />
	<div class="grid">
		<div><strong>Circulation</strong></div>
		<Tex math={`\\oint_C \\mathbf F\\cdot\\mathbf T\\,ds \\approx ${fmt(results.circ, 3)}`} />
		<Tex math={`\\iint_D \\operatorname{curl}\\mathbf F\\,dA \\approx ${fmt(results.curlInt, 3)}`} />
		<div><strong>Flux</strong></div>
		<Tex math={`\\oint_C \\mathbf F\\cdot\\mathbf n\\,ds \\approx ${fmt(results.flux, 3)}`} />
		<Tex math={`\\iint_D \\operatorname{div}\\mathbf F\\,dA \\approx ${fmt(results.divInt, 3)}`} />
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
	.grid {
		display: grid;
		grid-template-columns: auto 1fr 1fr;
		gap: 0.4rem 1rem;
		align-items: center;
		font-size: 0.95rem;
	}
</style>
