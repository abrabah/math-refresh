<!--
	@component
	The determinant of [a₁ a₂] as the signed area of the parallelogram spanned by the columns.
	Drag the column tips. Blue fill: positive (a₂ is counter-clockwise from a₁);
	red fill: negative (orientation flipped); a flat parallelogram has determinant 0.
-->
<script>
	import { JSXBoard, Tex, colors } from '#components';

	let p = $state([3, 1]);
	let q = $state([1, 2]);

	const fmt = (/** @type {number} */ t) => String(Math.round(t * 100) / 100);
	const det = $derived(p[0] * q[1] - q[0] * p[1]);

	/** @param {any} board */
	function setup(board) {
		const O = board.create('point', [0, 0], { visible: false, fixed: true });
		// unit square for reference
		board.create('polygon', [[0, 0], [1, 0], [1, 1], [0, 1]], {
			fillColor: colors.gray,
			fillOpacity: 0.15,
			borders: { strokeColor: colors.gray, strokeWidth: 1, dash: 1 },
			vertices: { visible: false },
			fixed: true
		});
		const P = board.create('point', [p[0], p[1]], { name: 'a₁', snapToGrid: true, size: 5, color: colors.blue, label: { offset: [8, 8] } });
		const Q = board.create('point', [q[0], q[1]], { name: 'a₂', snapToGrid: true, size: 5, color: colors.red, label: { offset: [8, 8] } });
		P.on('drag', () => (p = [P.X(), P.Y()]));
		Q.on('drag', () => (q = [Q.X(), Q.Y()]));
		const S = board.create('point', [() => P.X() + Q.X(), () => P.Y() + Q.Y()], { visible: false });
		const poly = board.create('polygon', [O, P, S, Q], {
			fillColor: colors.blue,
			fillOpacity: 0.25,
			borders: { strokeColor: colors.gray, strokeWidth: 1 },
			vertices: { visible: false }
		});
		board.create('arrow', [O, P], { strokeColor: colors.blue, strokeWidth: 3 });
		board.create('arrow', [O, Q], { strokeColor: colors.red, strokeWidth: 3 });
		const update = () => poly.setAttribute({ fillColor: det >= 0 ? colors.blue : colors.red });
		update();
		return update;
	}
</script>

<JSXBoard bbox={[-6, 6, 6, -5]} height={380} grid keepAspectRatio {setup} deps={[p, q]} caption="Drag the column vectors. The shaded area is |det A| times the area of the unit square (grey).">
	<div class="readout">
		<Tex
			math={`\\det\\begin{bmatrix} ${fmt(p[0])} & ${fmt(q[0])} \\\\ ${fmt(p[1])} & ${fmt(q[1])} \\end{bmatrix} = (${fmt(p[0])})(${fmt(q[1])}) - (${fmt(q[0])})(${fmt(p[1])}) = ${fmt(det)}`}
		/>
		<span class={det > 1e-9 ? 'pos' : det < -1e-9 ? 'neg' : 'zero'}>
			{#if det > 1e-9}Positive: orientation kept.{:else if det < -1e-9}Negative: orientation flipped (a mirror image).{:else}Zero: the columns are parallel and the parallelogram is flat.{/if}
		</span>
	</div>
</JSXBoard>

<style>
	.readout {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-around;
		gap: 0.6rem 1.2rem;
		margin-top: 0.4rem;
	}
	.pos {
		color: #3d7dd8;
	}
	.neg {
		color: #e05d5d;
	}
	.zero {
		color: #d4a017;
	}
</style>
