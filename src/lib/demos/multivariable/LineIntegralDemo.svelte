<!--
	@component
	The work done by a 2D force field along a path. Drag the endpoints A and B and the
	control points C₁, C₂ that bend the path. For a conservative field the work depends only on
	A and B; for the swirl it depends on the route.
-->
<script>
	import { JSXBoard, Tex, colors } from '#components';
	import { fieldArrows, boardRanges, simpson, fmt } from './helpers.js';

	const presets = [
		{
			label: 'F = (y, x)',
			tex: '\\mathbf F = (y,\\ x) = \\nabla(xy)',
			F: (/** @type {number} */ x, /** @type {number} */ y) => [y, x],
			phi: (/** @type {number} */ x, /** @type {number} */ y) => x * y
		},
		{
			label: 'F = (x, y)',
			tex: '\\mathbf F = (x,\\ y) = \\nabla\\big(\\tfrac12(x^2+y^2)\\big)',
			F: (/** @type {number} */ x, /** @type {number} */ y) => [x, y],
			phi: (/** @type {number} */ x, /** @type {number} */ y) => (x * x + y * y) / 2
		},
		{ label: 'Swirl F = (−y, x)', tex: '\\mathbf F = (-y,\\ x)', F: (/** @type {number} */ x, /** @type {number} */ y) => [-y, x], phi: null },
		{ label: 'Shear F = (−y, 0)', tex: '\\mathbf F = (-y,\\ 0)', F: (/** @type {number} */ x, /** @type {number} */ y) => [-y, 0], phi: null }
	];

	let choice = $state(0);
	let A = $state([-2.2, -1.2]);
	let B = $state([2, 1.5]);
	let C = $state([1.5, -2.4]);
	let D = $state([2.6, -0.4]);
	const p = $derived(presets[choice]);

	/** cubic Bézier from a to b with control points c and d: position and velocity at t */
	function bez(/** @type {number} */ t, /** @type {number[]} */ a, /** @type {number[]} */ c, /** @type {number[]} */ d, /** @type {number[]} */ b) {
		const s = 1 - t;
		const pos = [0, 1].map((k) => s ** 3 * a[k] + 3 * t * s * s * c[k] + 3 * t * t * s * d[k] + t ** 3 * b[k]);
		const vel = [0, 1].map((k) => 3 * s * s * (c[k] - a[k]) + 6 * t * s * (d[k] - c[k]) + 3 * t * t * (b[k] - d[k]));
		return { pos, vel };
	}
	const work = $derived(
		simpson(
			(t) => {
				const { pos, vel } = bez(t, A, C, D, B);
				const [u, v] = p.F(pos[0], pos[1]);
				return u * vel[0] + v * vel[1];
			},
			0,
			1,
			400
		)
	);

	/** @type {any} */
	let handles = null;

	/** @param {any} board */
	function setup(board) {
		const field = board.create('curve', [[0], [0]], { strokeColor: colors.orange, strokeWidth: 1.2, strokeOpacity: 0.75, highlight: false });
		field.updateDataArray = function () {
			const [xr, yr] = boardRanges(board);
			const a = fieldArrows((x, y) => /** @type {[number, number]} */ (presets[choice].F(x, y)), xr, yr, { step: 0.5, fill: 0.8 });
			this.dataX = a.x;
			this.dataY = a.y;
		};
		const pA = board.create('point', [A[0], A[1]], { name: 'A', size: 5, color: colors.green });
		const pB = board.create('point', [B[0], B[1]], { name: 'B', size: 5, color: colors.red });
		const pC = board.create('point', [C[0], C[1]], { name: 'C₁', size: 4, color: colors.gray, fillOpacity: 0.6 });
		const pD = board.create('point', [D[0], D[1]], { name: 'C₂', size: 4, color: colors.gray, fillOpacity: 0.6 });
		board.create('segment', [pA, pC], { strokeColor: colors.gray, dash: 2, strokeWidth: 1 });
		board.create('segment', [pD, pB], { strokeColor: colors.gray, dash: 2, strokeWidth: 1 });
		const at = (/** @type {number} */ t) => bez(t, [pA.X(), pA.Y()], [pC.X(), pC.Y()], [pD.X(), pD.Y()], [pB.X(), pB.Y()]);
		board.create('curve', [(/** @type {number} */ t) => at(t).pos[0], (/** @type {number} */ t) => at(t).pos[1], 0, 1], {
			strokeColor: colors.purple,
			strokeWidth: 4,
			highlight: false
		});
		// direction markers along the path
		for (const t0 of [0.3, 0.7]) {
			const m = board.create('point', [() => at(t0).pos[0], () => at(t0).pos[1]], { visible: false });
			const ahead = board.create('point', [() => at(t0 + 0.02).pos[0], () => at(t0 + 0.02).pos[1]], { visible: false });
			board.create('arrow', [m, ahead], { strokeColor: colors.purple, strokeWidth: 4, lastArrow: { type: 2, size: 7 } });
		}
		const sync = () => {
			A = [pA.X(), pA.Y()];
			B = [pB.X(), pB.Y()];
			C = [pC.X(), pC.Y()];
			D = [pD.X(), pD.Y()];
		};
		for (const q of [pA, pB, pC, pD]) q.on('drag', sync);
		handles = { pA, pB, sync, board };
	}

	function closeLoop() {
		if (!handles) return;
		handles.pB.moveTo([handles.pA.X(), handles.pA.Y()]);
		handles.sync();
		handles.board.update();
	}
</script>

<JSXBoard bbox={[-3.3, 3.3, 3.3, -3.3]} height={420} keepAspectRatio {setup} deps={choice} caption="Orange: the force field. Purple: the path from A to B (drag A, B and the control points C₁, C₂ that bend it).">
	<div class="row">
		{#each presets as pr, i (pr.label)}
			<button class="btn small" class:ghost={i !== choice} onclick={() => (choice = i)}>{pr.label}</button>
		{/each}
		<button class="btn small ghost" onclick={closeLoop}>Close the loop (move B to A)</button>
	</div>
	<div class="formula"><Tex math={p.tex} /></div>
	<div class="formula">
		<Tex math={`W = \\int_C \\mathbf F\\cdot d\\mathbf r \\approx ${fmt(work, 3)}`} />
		{#if p.phi}
			<span class="muted"><Tex math={`\\qquad f(B) - f(A) = ${fmt(p.phi(B[0], B[1]) - p.phi(A[0], A[1]), 3)}`} /></span>
		{/if}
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
	.muted {
		color: var(--text-muted);
	}
</style>
