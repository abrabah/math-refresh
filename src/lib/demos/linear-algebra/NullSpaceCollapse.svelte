<!--
	@component
	A 2×2 matrix of rank 1 squashes the plane onto a line (its column space). Every vector
	of the null space is sent to 0, and every line parallel to the null space collapses to
	a single output point. Compare with an invertible (rank 2) matrix.
-->
<script>
	import { JSXBoard, Tex, colors } from '#components';
	import { fmt, texMatrix } from './spaces-linalg.js';

	const presets = [
		{ m: [1, 2, 2, 4] },
		{ m: [1, -1, -2, 2] },
		{ m: [2, 1, 0, 0] },
		{ m: [0, 1, 0, 2] },
		{ m: [2, 1, 1, 1] }
	];
	let A = $state([1, 2, 2, 4]);
	let x = $state([1.5, 1]);

	const det = $derived(A[0] * A[3] - A[1] * A[2]);
	const rank = $derived(Math.abs(det) > 1e-9 ? 2 : A.some((v) => v !== 0) ? 1 : 0);
	const Ax = $derived([A[0] * x[0] + A[1] * x[1], A[2] * x[0] + A[3] * x[1]]);
	// direction of the column space (rank 1) and of the null space
	const colDir = $derived(Math.hypot(A[0], A[2]) > 1e-9 ? [A[0], A[2]] : [A[1], A[3]]);
	const nullDir = $derived.by(() => {
		const r = Math.hypot(A[0], A[1]) > 1e-9 ? [A[0], A[1]] : [A[2], A[3]];
		return [-r[1], r[0]];
	});

	const T = (/** @type {number} */ p, /** @type {number} */ q) => [A[0] * p + A[1] * q, A[2] * p + A[3] * q];

	/** @param {any} board */
	function setup(board) {
		// a grid of input points (grey) and their images (orange)
		for (let i = -3; i <= 3; i++) {
			for (let j = -3; j <= 3; j++) {
				board.create('point', [i, j], { fixed: true, size: 1.5, color: '#c9cfd8', name: '', highlight: false, showInfobox: false });
				board.create('point', [() => T(i, j)[0], () => T(i, j)[1]], { size: 2, color: colors.orange, name: '', highlight: false, showInfobox: false });
			}
		}
		const lineStyle = { straightFirst: true, straightLast: true, highlight: false };
		const hidden = (/** @type {() => number} */ fx, /** @type {() => number} */ fy) => board.create('point', [fx, fy], { visible: false });
		const O = hidden(() => 0, () => 0);
		const col = board.create('line', [O, hidden(() => colDir[0], () => colDir[1])], { ...lineStyle, strokeColor: colors.orange, strokeWidth: 5, strokeOpacity: 0.45 });
		const nul = board.create('line', [O, hidden(() => nullDir[0], () => nullDir[1])], { ...lineStyle, strokeColor: colors.purple, strokeWidth: 3 });
		const X = board.create('point', [x[0], x[1]], { name: 'x', size: 5, color: colors.blue, label: { color: colors.blue, fontSize: 15 } });
		X.on('drag', () => (x = [X.X(), X.Y()]));
		const parallel = board.create('line', [X, hidden(() => X.X() + nullDir[0], () => X.Y() + nullDir[1])], { ...lineStyle, strokeColor: colors.blue, dash: 2, strokeWidth: 1.5 });
		board.create('arrow', [O, X], { strokeColor: colors.blue, strokeWidth: 2.5 });
		const Y = board.create('point', [() => Ax[0], () => Ax[1]], { name: 'Ax', size: 5, color: colors.red, label: { color: colors.red, fontSize: 15 } });
		board.create('arrow', [O, Y], { strokeColor: colors.red, strokeWidth: 2.5 });
		const update = () => {
			const singular = rank === 1;
			col.setAttribute({ visible: singular });
			nul.setAttribute({ visible: singular });
			parallel.setAttribute({ visible: singular });
		};
		update();
		return update;
	}
</script>

<JSXBoard
	bbox={[-6, 6, 6, -6]}
	height={420}
	keepAspectRatio
	{setup}
	deps={[A, x]}
	caption="Grey dots: inputs. Orange dots: their images. Purple: null space. Thick orange: column space. Every input on the dashed blue line lands on the same output Ax."
>
	<div class="presets">
		{#each presets as p, i (i)}
			<button class="btn small" class:primary={A.join() === p.m.join()} onclick={() => (A = [...p.m])}>
				<Tex math={texMatrix([[p.m[0], p.m[1]], [p.m[2], p.m[3]]], 0)} />
			</button>
		{/each}
	</div>
	<div class="readout">
		<Tex math={`A\\mathbf{x} = (${fmt(Ax[0])},\\ ${fmt(Ax[1])})`} />
		<Tex math={`\\operatorname{rank} A = ${rank},\\quad \\dim \\operatorname{Nul} A = ${2 - rank},\\quad ${rank} + ${2 - rank} = 2`} />
	</div>
	<p class="note">
		{#if rank === 1}
			The plane is flattened onto the column space. Drag x along the dashed line: Ax does not move. Information along the null space is lost.
		{:else}
			Invertible: nothing but 0 is sent to 0, the images fill the whole plane, and every output comes from exactly one input.
		{/if}
	</p>
</JSXBoard>

<style>
	.presets {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-bottom: 0.4rem;
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		gap: 1.5rem;
		font-size: 0.95rem;
	}
	.note {
		margin: 0.4rem 0 0;
		font-size: 0.88rem;
		color: var(--text-muted);
	}
</style>
