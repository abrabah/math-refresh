<!--
	@component
	Jacobi vs Gauss–Seidel on the 2×2 system
	  2x + c·y = 2 + c,   x + 2y = 3     (solution (1, 1)).
	Each equation is a line; Gauss–Seidel walks a staircase between them, Jacobi updates
	both coordinates at once. Drag the start point; change c to make the method diverge.
-->
<script>
	import { JSXBoard, Plotly, Slider, Tex, colors } from '#components';

	let c = $state(1);
	let x0 = $state(-1.5);
	let y0 = $state(3);
	const N = 30;

	/** @param {number} cc @param {number} sx @param {number} sy */
	function jacobi(cc, sx, sy) {
		const pts = [[sx, sy]];
		let x = sx,
			y = sy;
		for (let k = 0; k < N; k++) {
			const nx = (2 + cc - cc * y) / 2;
			const ny = (3 - x) / 2;
			x = nx;
			y = ny;
			pts.push([x, y]);
		}
		return pts;
	}
	/** returns full iterates and the staircase path @param {number} cc @param {number} sx @param {number} sy */
	function gaussSeidel(cc, sx, sy) {
		const pts = [[sx, sy]];
		const path = [[sx, sy]];
		let x = sx,
			y = sy;
		for (let k = 0; k < N; k++) {
			x = (2 + cc - cc * y) / 2;
			path.push([x, y]);
			y = (3 - x) / 2;
			path.push([x, y]);
			pts.push([x, y]);
		}
		return { pts, path };
	}

	const J = $derived(jacobi(c, x0, y0));
	const GS = $derived(gaussSeidel(c, x0, y0));
	const err = (/** @type {number[][]} */ pts) => pts.map(([x, y]) => Math.min(1e8, Math.max(Math.abs(x - 1), Math.abs(y - 1), 1e-17)));
	const rhoJ = $derived(Math.sqrt(Math.abs(c)) / 2);
	const rhoGS = $derived(Math.abs(c) / 4);
	const steps = 8; // iterations drawn on the board

	const data = $derived([
		{ x: J.map((_, k) => k), y: err(J), name: 'Jacobi', mode: 'lines+markers', line: { color: colors.orange } },
		{ x: GS.pts.map((_, k) => k), y: err(GS.pts), name: 'Gauss–Seidel', mode: 'lines+markers', line: { color: colors.purple } }
	]);
	const layout = {
		xaxis: { title: { text: 'iteration k' } },
		yaxis: { title: { text: 'max error' }, type: 'log', exponentformat: 'power' },
		legend: { x: 0.65, y: 0.98 },
		margin: { l: 60, r: 15, t: 10, b: 45 }
	};

	/** @param {any} board */
	function setup(board) {
		// 2x + c y - (2 + c) = 0  and  x + 2y - 3 = 0, written as [const, a, b]
		board.create('line', [() => -(2 + c), 2, () => c], { strokeColor: colors.blue, strokeWidth: 2 });
		board.create('line', [-3, 1, 2], { strokeColor: colors.green, strokeWidth: 2 });
		const jc = board.create('curve', [[0], [0]], { strokeColor: colors.orange, strokeWidth: 2, dash: 2 });
		jc.updateDataArray = function () {
			const p = J.slice(0, steps + 1);
			this.dataX = p.map((q) => q[0]);
			this.dataY = p.map((q) => q[1]);
		};
		const gc = board.create('curve', [[0], [0]], { strokeColor: colors.purple, strokeWidth: 2 });
		gc.updateDataArray = function () {
			const p = GS.path.slice(0, 2 * steps + 1);
			this.dataX = p.map((q) => q[0]);
			this.dataY = p.map((q) => q[1]);
		};
		board.create('point', [1, 1], { name: 'solution', fixed: true, color: colors.ink, size: 3 });
		const P = board.create('point', [x0, y0], { name: 'start', color: colors.red, size: 5 });
		P.on('drag', () => {
			x0 = P.X();
			y0 = P.Y();
		});
	}
</script>

<JSXBoard bbox={[-3, 4, 5, -2]} height={340} {setup} deps={[c, x0, y0]} caption="Blue: 2x + cy = 2 + c. Green: x + 2y = 3. Purple: Gauss–Seidel staircase. Dashed orange: Jacobi. Drag the red start point.">
	<Slider label="c" tex bind:value={c} min={-6} max={3.5} step={0.1} />
	<div class="readout">
		<Tex math={`\\rho(T_J) = \\tfrac{\\sqrt{\\lvert c\\rvert}}{2} = ${rhoJ.toFixed(3)}`} />
		<Tex math={`\\rho(T_{GS}) = \\tfrac{\\lvert c\\rvert}{4} = ${rhoGS.toFixed(3)}`} />
		<span class:bad={rhoJ >= 1}>{rhoJ < 1 ? 'both converge' : 'both diverge'}</span>
	</div>
</JSXBoard>

<Plotly {data} {layout} height={260} caption="Error after each iteration (log scale). Gauss–Seidel's line is twice as steep: one GS step is worth two Jacobi steps here." />

<style>
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.8rem;
		margin-top: 0.4rem;
		font-size: 0.92rem;
	}
	.bad {
		color: #e05d5d;
		font-weight: 600;
	}
</style>
