<!--
	@component
	A matrix A moves the letter F (grey) to a new shape (blue). Drag the target b:
	the inverse finds the unique x with Ax = b. When det A = 0, A flattens the plane
	and nothing can undo it.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let a = $state(1);
	let b = $state(1);
	let c = $state(0);
	let d = $state(1);
	let target = $state([3, 2]);

	const fmt = (/** @type {number} */ t) => String(Math.round(t * 100) / 100);
	const det = $derived(a * d - b * c);
	const invertible = $derived(Math.abs(det) > 1e-9);
	const x = $derived(invertible ? [(d * target[0] - b * target[1]) / det, (-c * target[0] + a * target[1]) / det] : [NaN, NaN]);

	// the letter F as a polygon
	const F = [
		[0, 0],
		[0.6, 0],
		[0.6, 1.2],
		[1.4, 1.2],
		[1.4, 1.7],
		[0.6, 1.7],
		[0.6, 2.4],
		[1.8, 2.4],
		[1.8, 3],
		[0, 3]
	];

	/** @param {any} board */
	function setup(board) {
		const O = board.create('point', [0, 0], { visible: false, fixed: true });
		board.create('polygon', F, {
			fillColor: colors.gray,
			fillOpacity: 0.25,
			borders: { strokeColor: colors.gray, strokeWidth: 1 },
			vertices: { visible: false },
			fixed: true
		});
		const imgF = F.map(([s, t]) => board.create('point', [() => a * s + b * t, () => c * s + d * t], { visible: false }));
		board.create('polygon', imgF, {
			fillColor: colors.blue,
			fillOpacity: 0.3,
			borders: { strokeColor: colors.blue, strokeWidth: 1.5 },
			vertices: { visible: false }
		});
		const B = board.create('point', [target[0], target[1]], {
			name: 'b',
			snapToGrid: true,
			snapSizeX: 0.5,
			snapSizeY: 0.5,
			size: 5,
			color: colors.red,
			label: { offset: [8, 8] }
		});
		B.on('drag', () => (target = [B.X(), B.Y()]));
		board.create('arrow', [O, B], { strokeColor: colors.red, strokeWidth: 3 });
		const X = board.create('point', [() => (invertible ? x[0] : 0), () => (invertible ? x[1] : 0)], {
			name: 'x = A⁻¹b',
			fixed: true,
			size: 4,
			color: colors.green,
			label: { offset: [8, -14] }
		});
		const XA = board.create('arrow', [O, X], { strokeColor: colors.green, strokeWidth: 3, dash: 2 });
		const update = () => {
			X.setAttribute({ visible: invertible });
			XA.setAttribute({ visible: invertible });
		};
		update();
		return update;
	}
</script>

<JSXBoard bbox={[-7, 6, 7, -5]} height={380} grid keepAspectRatio {setup} deps={[a, b, c, d, target]} caption="Grey: the original F. Blue: its image under A. Drag b (red); the green arrow is the unique x with Ax = b.">
	<div class="grid">
		<div>
			<Slider label="a" tex bind:value={a} min={-3} max={3} step={0.5} />
			<Slider label="c" tex bind:value={c} min={-3} max={3} step={0.5} />
		</div>
		<div>
			<Slider label="b" tex bind:value={b} min={-3} max={3} step={0.5} />
			<Slider label="d" tex bind:value={d} min={-3} max={3} step={0.5} />
		</div>
	</div>
	<div class="readout">
		<Tex math={`A = \\begin{bmatrix} ${fmt(a)} & ${fmt(b)} \\\\ ${fmt(c)} & ${fmt(d)} \\end{bmatrix},\\quad \\det A = ${fmt(det)}`} />
		{#if invertible}
			<Tex
				math={`A^{-1} = \\frac{1}{${fmt(det)}}\\begin{bmatrix} ${fmt(d)} & ${fmt(-b)} \\\\ ${fmt(-c)} & ${fmt(a)} \\end{bmatrix},\\quad \\mathbf x = A^{-1}\\mathbf b = (${fmt(x[0])},\\ ${fmt(x[1])})`}
			/>
		{:else}
			<span class="warn">det A = 0: A squashes the plane onto a line (or a point). A has no inverse.</span>
		{/if}
	</div>
</JSXBoard>

<style>
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
		gap: 0 1.5rem;
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-around;
		gap: 0.6rem 1.2rem;
		margin-top: 0.4rem;
	}
	.warn {
		color: #e05d5d;
	}
</style>
