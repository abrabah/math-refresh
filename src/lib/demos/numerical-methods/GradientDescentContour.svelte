<!--
	@component
	Gradient descent on the elongated quadratic f(x, y) = (x² + κ y²)/2, drawn as contour ellipses.
	Drag the start point, change the learning rate and the condition number κ, and optionally add
	momentum or show the single Newton step (which lands exactly on the minimum of a quadratic).
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let eta = $state(0.15);
	let kappa = $state(10);
	let steps = $state(20);
	let momentum = $state(false);
	let showNewton = $state(false);
	let sx = $state(-4);
	let sy = $state(2);

	const f = (/** @type {number} */ x, /** @type {number} */ y) => (x * x + kappa * y * y) / 2;
	const L = $derived(Math.max(1, kappa));
	const limit = $derived(2 / L);

	const path = $derived.by(() => {
		const beta = momentum ? 0.7 : 0;
		let x = sx,
			y = sy,
			vx = 0,
			vy = 0;
		const pts = [[x, y]];
		for (let k = 0; k < steps; k++) {
			vx = beta * vx - eta * x;
			vy = beta * vy - eta * kappa * y;
			x += vx;
			y += vy;
			if (!Number.isFinite(x) || !Number.isFinite(y) || Math.abs(x) > 1e6 || Math.abs(y) > 1e6) break;
			pts.push([x, y]);
		}
		return pts;
	});
	const last = $derived(path[path.length - 1]);
	const fLast = $derived(f(last[0], last[1]));
	const status = $derived(
		path.length <= steps
			? 'diverged'
			: fLast < 1e-3
				? 'converged'
				: fLast > f(sx, sy)
					? 'diverging'
					: 'still going'
	);

	const levels = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6];
	const MAXPTS = 81;

	/** @param {any} board */
	function setup(board) {
		for (const r of levels) {
			board.create(
				'curve',
				[(/** @type {number} */ t) => r * Math.cos(t), (/** @type {number} */ t) => (r / Math.sqrt(kappa)) * Math.sin(t), 0, 2 * Math.PI],
				{ strokeColor: colors.gray, strokeWidth: 1, strokeOpacity: 0.55, highlight: false }
			);
		}
		board.create('point', [0, 0], { name: 'min', fixed: true, size: 3, color: colors.green, label: { offset: [6, -10] } });

		const curve = board.create('curve', [[0], [0]], { strokeColor: colors.red, strokeWidth: 2 });
		curve.updateDataArray = function () {
			this.dataX = path.map((p) => Math.max(-50, Math.min(50, p[0])));
			this.dataY = path.map((p) => Math.max(-50, Math.min(50, p[1])));
		};
		const dots = [];
		for (let i = 1; i < MAXPTS; i++) {
			dots[i] = board.create('point', [() => path[Math.min(i, path.length - 1)][0], () => path[Math.min(i, path.length - 1)][1]], {
				name: '',
				fixed: true,
				size: 2,
				color: colors.red,
				highlight: false
			});
		}
		const newton = board.create('segment', [[() => sx, () => sy], [0, 0]], {
			strokeColor: colors.purple,
			dash: 2,
			strokeWidth: 2,
			visible: false,
			highlight: false
		});
		const P = board.create('point', [sx, sy], { name: 'start', size: 5, color: colors.blue });
		P.on('drag', () => {
			sx = P.X();
			sy = P.Y();
		});
		const refresh = () => {
			for (let i = 1; i < MAXPTS; i++) dots[i].setAttribute({ visible: i < path.length });
			newton.setAttribute({ visible: showNewton });
		};
		refresh();
		return refresh;
	}
</script>

<JSXBoard
	bbox={[-5.5, 3.6, 5.5, -3.6]}
	height={380}
	{setup}
	deps={[eta, kappa, steps, momentum, showNewton, sx, sy]}
	caption="Contours of f(x, y) = (x² + κy²)/2. Drag the blue start point. Red: gradient descent iterates. Dashed purple: one Newton step."
>
	<Slider label="\eta" tex bind:value={eta} min={0.01} max={0.5} step={0.005} />
	<Slider label="\kappa" tex bind:value={kappa} min={1} max={25} step={0.5} />
	<Slider label="steps" bind:value={steps} min={1} max={80} step={1} />
	<div class="toggles">
		<label><input type="checkbox" bind:checked={momentum} /> momentum (β = 0.7)</label>
		<label><input type="checkbox" bind:checked={showNewton} /> show Newton step</label>
	</div>
	<div class="readout">
		<span><Tex math={`\\text{stable if } \\eta < 2/L = ${limit.toFixed(3)}`} /></span>
		<span><Tex math={`f(x_{${path.length - 1}}) = ${fLast < 1e-4 ? fLast.toExponential(2) : fLast.toPrecision(4)}`} /></span>
		<span class="status" class:bad={status.startsWith('diverg')}>{status}</span>
	</div>
</JSXBoard>

<style>
	.toggles {
		display: flex;
		flex-wrap: wrap;
		gap: 1.2rem;
		font-size: 0.9rem;
		margin: 0.3rem 0;
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 1rem;
		margin-top: 0.3rem;
		font-size: 0.95rem;
	}
	.status {
		font-weight: 600;
		color: #2a9d8f;
	}
	.status.bad {
		color: #e05d5d;
	}
</style>
