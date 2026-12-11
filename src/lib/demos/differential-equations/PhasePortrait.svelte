<!--
	@component
	Phase portrait of the linear system x' = A x for an editable 2×2 matrix A.
	Shows the direction field, sample trajectories, real eigenvector lines, the eigenvalues and the
	type of the origin, plus the matching point in the trace–determinant plane.
	Click the portrait to add your own trajectory.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';
	import { directionFieldData, solveSystem, fmt } from './ode.js';

	const presets = [
		{ name: 'Saddle', A: [1, 1, 4, 1] },
		{ name: 'Stable node', A: [-2, 1, 1, -2] },
		{ name: 'Spiral sink', A: [-1, 2, -2, -1] },
		{ name: 'Centre', A: [0, 1, -4, 0] },
		{ name: 'Spiral source', A: [0.3, 2, -2, 0.3] },
		{ name: 'Degenerate node', A: [-1, 1, 0, -1] }
	];

	let a = $state(-1);
	let b = $state(2);
	let c = $state(-2);
	let d = $state(-1);
	let clicks = $state(/** @type {[number, number][]} */ ([]));

	const tr = $derived(a + d);
	const det = $derived(a * d - b * c);
	const disc = $derived(tr * tr - 4 * det);
	const eig = $derived.by(() => {
		if (disc >= 0) {
			const s = Math.sqrt(disc);
			return { real: true, l1: (tr + s) / 2, l2: (tr - s) / 2, im: 0 };
		}
		return { real: false, l1: tr / 2, l2: tr / 2, im: Math.sqrt(-disc) / 2 };
	});
	const eps = 1e-9;
	const kind = $derived.by(() => {
		if (det < -eps) return 'saddle (unstable)';
		if (Math.abs(det) <= eps) return 'degenerate: a whole line of equilibria';
		if (Math.abs(tr) <= eps) return 'centre (neutrally stable)';
		const st = tr < 0 ? 'stable' : 'unstable';
		if (Math.abs(disc) <= eps) return `degenerate node (${st})`;
		if (disc > 0) return `node (${st})`;
		return `spiral (${st})`;
	});
	const eigTex = $derived(
		eig.real
			? `\\lambda_1 = ${fmt(eig.l1)},\\; \\lambda_2 = ${fmt(eig.l2)}`
			: `\\lambda = ${fmt(eig.l1)} \\pm ${fmt(eig.im)}\\,i`
	);

	/** eigenvector for a real eigenvalue λ */
	const evec = (/** @type {number} */ l) => {
		// (a − λ) v1 + b v2 = 0  or  c v1 + (d − λ) v2 = 0
		let v = Math.abs(b) > 1e-9 || Math.abs(a - l) > 1e-9 ? [b, l - a] : [l - d, c];
		if (Math.hypot(v[0], v[1]) < 1e-9) v = [1, 0];
		const n = Math.hypot(v[0], v[1]);
		return [v[0] / n, v[1] / n];
	};

	const F = (/** @type {number} */ _t, /** @type {number[]} */ [x, y]) => [
		a * x + b * y,
		c * x + d * y
	];

	/** @param {number} x @param {number} y */
	function orbit(x, y) {
		const fwd = solveSystem(F, 0, [x, y], 0.02, 600, 40);
		const bwd = solveSystem(F, 0, [x, y], -0.02, 600, 40);
		const pts = [...bwd.x.reverse(), ...fwd.x.slice(1)];
		return { X: pts.map((p) => p[0]), Y: pts.map((p) => p[1]) };
	}

	/** @param {number[]} A */
	function setPreset(A) {
		[a, b, c, d] = A;
		clicks = [];
	}

	/** @param {any} board */
	function setup(board) {
		const field = board.create('curve', [[0], [0]], {
			strokeColor: colors.gray,
			strokeWidth: 1,
			strokeOpacity: 0.7,
			fixed: true,
			highlight: false
		});
		field.updateDataArray = function () {
			const D = directionFieldData(
				(x, y) => [a * x + b * y, c * x + d * y],
				[-4, 4, 4, -4],
				17,
				17
			);
			this.dataX = D.X;
			this.dataY = D.Y;
		};
		const eigLines = board.create('curve', [[0], [0]], {
			strokeColor: colors.red,
			strokeWidth: 2,
			dash: 2,
			fixed: true,
			highlight: false
		});
		eigLines.updateDataArray = function () {
			if (!eig.real || Math.abs(det) <= eps) {
				this.dataX = [];
				this.dataY = [];
				return;
			}
			const v1 = evec(eig.l1);
			const v2 = evec(eig.l2);
			this.dataX = [-6 * v1[0], 6 * v1[0], NaN, -6 * v2[0], 6 * v2[0]];
			this.dataY = [-6 * v1[1], 6 * v1[1], NaN, -6 * v2[1], 6 * v2[1]];
		};
		const seeds = board.create('curve', [[0], [0]], {
			strokeColor: colors.blue,
			strokeWidth: 1.8,
			fixed: true,
			highlight: false
		});
		seeds.updateDataArray = function () {
			/** @type {number[]} */ const X = [];
			/** @type {number[]} */ const Y = [];
			for (let i = 0; i < 12; i++) {
				const th = (i * Math.PI) / 6 + 0.13;
				const o = orbit(3.2 * Math.cos(th), 3.2 * Math.sin(th));
				X.push(...o.X, NaN);
				Y.push(...o.Y, NaN);
			}
			this.dataX = X;
			this.dataY = Y;
		};
		const mine = board.create('curve', [[0], [0]], {
			strokeColor: colors.purple,
			strokeWidth: 3,
			fixed: true,
			highlight: false
		});
		mine.updateDataArray = function () {
			/** @type {number[]} */ const X = [];
			/** @type {number[]} */ const Y = [];
			for (const [x, y] of clicks) {
				const o = orbit(x, y);
				X.push(...o.X, NaN);
				Y.push(...o.Y, NaN);
			}
			this.dataX = X;
			this.dataY = Y;
		};
		board.create('point', [0, 0], {
			name: '',
			size: 4,
			color: colors.ink,
			fixed: true,
			showInfobox: false
		});
		board.on('down', (/** @type {any} */ e) => {
			const [x, y] = board.getUsrCoordsOfMouse(e);
			clicks = [...clicks.slice(-5), [x, y]];
		});
	}

	/** @param {any} board */
	function setupTD(board) {
		board.create('functiongraph', [(/** @type {number} */ t) => (t * t) / 4, -4.5, 4.5], {
			strokeColor: colors.green,
			strokeWidth: 2
		});
		board.create('text', [-3.9, 4.6, 'stable spirals'], { fontSize: 11, fixed: true });
		board.create('text', [1.6, 4.6, 'unstable spirals'], { fontSize: 11, fixed: true });
		board.create('text', [-4.4, 1.4, 'stable nodes'], { fontSize: 11, fixed: true });
		board.create('text', [2.3, 1.4, 'unstable nodes'], { fontSize: 11, fixed: true });
		board.create('text', [-1.0, -1.6, 'saddles'], { fontSize: 11, fixed: true });
		board.create('text', [0.1, 5.6, 'det = tr²/4'], {
			fontSize: 11,
			color: colors.green,
			fixed: true
		});
		board.create(
			'point',
			[() => Math.max(-4.8, Math.min(4.8, tr)), () => Math.max(-2.8, Math.min(6.8, det))],
			{
				name: '',
				size: 5,
				color: colors.red,
				fixed: true,
				showInfobox: false
			}
		);
	}
</script>

<div class="bar">
	{#each presets as p (p.name)}
		<button onclick={() => setPreset(p.A)}>{p.name}</button>
	{/each}
</div>
<div class="wrap">
	<div>
		<JSXBoard
			bbox={[-4, 4, 4, -4]}
			height={380}
			keepAspectRatio
			{setup}
			deps={[a, b, c, d, clicks]}
			caption="Phase portrait. Blue: sample trajectories. Red dashed: eigenvector lines. Click to add your own (purple)."
		/>
	</div>
	<div>
		<JSXBoard
			bbox={[-5, 7, 5, -3]}
			height={380}
			setup={setupTD}
			deps={[a, b, c, d]}
			caption="Trace–determinant plane: the red dot is your matrix."
		/>
	</div>
</div>
<div class="controls">
	<div class="row">
		<Tex
			math={`A = \\begin{pmatrix} ${fmt(a, 1)} & ${fmt(b, 1)} \\\\ ${fmt(c, 1)} & ${fmt(d, 1)} \\end{pmatrix}`}
		/>
		<div>
			<div><Tex math={eigTex} /></div>
			<div><Tex math={`\\operatorname{tr}A = ${fmt(tr)},\\quad \\det A = ${fmt(det)}`} /></div>
			<div class="kind">Origin: {kind}</div>
		</div>
	</div>
	<Slider label="a" tex bind:value={a} min={-3} max={3} step={0.1} />
	<Slider label="b" tex bind:value={b} min={-3} max={3} step={0.1} />
	<Slider label="c" tex bind:value={c} min={-3} max={3} step={0.1} />
	<Slider label="d" tex bind:value={d} min={-3} max={3} step={0.1} />
</div>

<style>
	.bar {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-top: 1.5rem;
		font-family: var(--font-ui);
		font-size: 0.9rem;
	}
	.wrap {
		display: grid;
		grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
		gap: 0.5rem;
	}
	@media (max-width: 700px) {
		.wrap {
			grid-template-columns: 1fr;
		}
	}
	.wrap :global(figure) {
		margin: 0.8rem 0 0.3rem;
	}
	.controls {
		font-family: var(--font-ui);
		margin-bottom: 1.5rem;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 2rem;
		align-items: center;
		margin-bottom: 0.4rem;
	}
	.kind {
		font-weight: 600;
		color: var(--accent-strong);
	}
	button {
		padding: 0.2rem 0.7rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
		cursor: pointer;
		font: inherit;
	}
</style>
