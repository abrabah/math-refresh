<!--
	@component
	Drag the tips of u and v. The sum u + v is the diagonal of the parallelogram they span
	(head-to-tail addition), and the slider scales u by a number c.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let { u0 = [3, 1], v0 = [1, 2] } = $props();

	let u = $state([3, 1]);
	let v = $state([1, 2]);
	let c = $state(-1);

	const fmt = (/** @type {number} */ x) => String(Math.round(x * 100) / 100);
	const vec = (/** @type {number[]} */ w) => `\\begin{bmatrix} ${fmt(w[0])} \\\\ ${fmt(w[1])} \\end{bmatrix}`;

	/** @param {any} board */
	function setup(board) {
		u = [...u0];
		v = [...v0];
		const O = board.create('point', [0, 0], { visible: false, fixed: true });
		const U = board.create('point', u0, { name: 'u', snapToGrid: true, size: 5, color: colors.blue, label: { offset: [8, 8] } });
		const V = board.create('point', v0, { name: 'v', snapToGrid: true, size: 5, color: colors.red, label: { offset: [8, 8] } });
		U.on('drag', () => (u = [U.X(), U.Y()]));
		V.on('drag', () => (v = [V.X(), V.Y()]));

		const S = board.create('point', [() => U.X() + V.X(), () => U.Y() + V.Y()], {
			name: 'u + v',
			fixed: true,
			size: 3,
			color: colors.purple,
			label: { offset: [8, -12] }
		});
		board.create('polygon', [O, U, S, V], {
			fillColor: colors.purple,
			fillOpacity: 0.08,
			borders: { strokeColor: colors.gray, dash: 2, strokeWidth: 1 },
			vertices: { visible: false }
		});
		board.create('arrow', [O, U], { strokeColor: colors.blue, strokeWidth: 3 });
		board.create('arrow', [O, V], { strokeColor: colors.red, strokeWidth: 3 });
		board.create('arrow', [O, S], { strokeColor: colors.purple, strokeWidth: 3 });

		// c·u
		const C = board.create('point', [() => c * U.X(), () => c * U.Y()], {
			name: 'cu',
			fixed: true,
			size: 2,
			color: colors.green,
			label: { offset: [8, -12] }
		});
		board.create('arrow', [O, C], { strokeColor: colors.green, strokeWidth: 2, dash: 1 });
	}
</script>

<JSXBoard bbox={[-7, 6, 7, -4]} height={380} grid keepAspectRatio {setup} deps={c} caption="Drag the tips of u (blue) and v (red). The purple diagonal is u + v; the dotted green arrow is c·u.">
	<Slider label="c" tex bind:value={c} min={-2} max={2} step={0.1} />
	<div class="readout">
		<Tex math={`\\mathbf u + \\mathbf v = ${vec(u)} + ${vec(v)} = ${vec([u[0] + v[0], u[1] + v[1]])}`} />
		<Tex math={`${fmt(c)}\\,\\mathbf u = ${vec([c * u[0], c * u[1]])}`} />
	</div>
</JSXBoard>

<style>
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-around;
		gap: 1rem;
		margin-top: 0.4rem;
	}
</style>
