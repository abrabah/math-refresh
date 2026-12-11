<!--
	@component
	Ax as a combination of the columns of A: Ax = x₁·a₁ + x₂·a₂.
	Set the entries of A with sliders and drag the input x. The light grid shows where
	A sends the whole square grid.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let a = $state(2);
	let b = $state(-1);
	let c = $state(1);
	let d = $state(1);
	let x = $state([1, 2]);

	const fmt = (/** @type {number} */ t) => String(Math.round(t * 100) / 100);
	const Ax = $derived([a * x[0] + b * x[1], c * x[0] + d * x[1]]);

	/** @param {any} board */
	function setup(board) {
		const O = board.create('point', [0, 0], { visible: false, fixed: true });
		/** @param {number} s @param {number} t @returns {[() => number, () => number]} */
		const img = (s, t) => [() => a * s + b * t, () => c * s + d * t];
		for (let k = -6; k <= 6; k++) {
			const style = { strokeColor: colors.purple, strokeOpacity: k === 0 ? 0.45 : 0.15, strokeWidth: 1, fixed: true };
			board.create('segment', [img(k, -6), img(k, 6)], style);
			board.create('segment', [img(-6, k), img(6, k)], style);
		}
		const X = board.create('point', [x[0], x[1]], {
			name: 'x',
			snapToGrid: true,
			snapSizeX: 0.5,
			snapSizeY: 0.5,
			size: 5,
			color: colors.ink,
			label: { offset: [8, 8] }
		});
		X.on('drag', () => (x = [X.X(), X.Y()]));
		board.create('arrow', [O, X], { strokeColor: colors.ink, strokeWidth: 2, strokeOpacity: 0.5 });

		// columns a1 and a2
		const A1 = board.create('point', [() => a, () => c], { name: 'a₁', fixed: true, size: 2, color: colors.blue });
		const A2 = board.create('point', [() => b, () => d], { name: 'a₂', fixed: true, size: 2, color: colors.red });
		board.create('arrow', [O, A1], { strokeColor: colors.blue, strokeWidth: 2, dash: 2 });
		board.create('arrow', [O, A2], { strokeColor: colors.red, strokeWidth: 2, dash: 2 });

		// x1·a1, then x2·a2 head to tail
		const M = board.create('point', [() => X.X() * a, () => X.X() * c], { visible: false });
		const Y = board.create('point', [() => a * X.X() + b * X.Y(), () => c * X.X() + d * X.Y()], {
			name: 'Ax',
			fixed: true,
			size: 4,
			color: colors.purple,
			label: { offset: [8, -12] }
		});
		board.create('arrow', [O, M], { strokeColor: colors.blue, strokeWidth: 3.5 });
		board.create('arrow', [M, Y], { strokeColor: colors.red, strokeWidth: 3.5 });
		board.create('arrow', [O, Y], { strokeColor: colors.purple, strokeWidth: 2 });
	}
</script>

<JSXBoard bbox={[-8, 7, 8, -6]} height={400} grid keepAspectRatio {setup} deps={[a, b, c, d]} caption="Drag x. Ax (purple) is reached by walking x₁ copies of column a₁ (blue), then x₂ copies of column a₂ (red).">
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
		<Tex
			math={`\\begin{bmatrix} ${fmt(a)} & ${fmt(b)} \\\\ ${fmt(c)} & ${fmt(d)} \\end{bmatrix}\\begin{bmatrix} ${fmt(x[0])} \\\\ ${fmt(x[1])} \\end{bmatrix} = ${fmt(x[0])}\\begin{bmatrix} ${fmt(a)} \\\\ ${fmt(c)} \\end{bmatrix} + ${fmt(x[1])}\\begin{bmatrix} ${fmt(b)} \\\\ ${fmt(d)} \\end{bmatrix} = \\begin{bmatrix} ${fmt(Ax[0])} \\\\ ${fmt(Ax[1])} \\end{bmatrix}`}
		/>
	</div>
</JSXBoard>

<style>
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
		gap: 0 1.5rem;
	}
	.readout {
		margin-top: 0.4rem;
		text-align: center;
		overflow-x: auto;
	}
</style>
