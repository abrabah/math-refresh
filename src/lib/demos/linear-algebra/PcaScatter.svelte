<!--
	@component
	Principal component analysis in 2D. Turn a line through the centre of a data cloud:
	the spread (variance) of the projected points is largest, and the squared distances to
	the line are smallest, exactly along the first principal component.
-->
<script>
	import { JSXBoard, Slider, colors } from '#components';
	import { fmt, eig2, seeded } from './spaces-linalg.js';

	// a fixed, centred, correlated cloud of 60 points
	const rand = seeded(7);
	const gauss = () => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());
	const raw = Array.from({ length: 60 }, () => {
		const p = 1.6 * gauss();
		const q = 0.5 * gauss();
		const t = (32 * Math.PI) / 180;
		return [p * Math.cos(t) - q * Math.sin(t), p * Math.sin(t) + q * Math.cos(t)];
	});
	const mean = [0, 1].map((k) => raw.reduce((s, p) => s + p[k], 0) / raw.length);
	const pts = raw.map((p) => [p[0] - mean[0], p[1] - mean[1]]);
	const N = pts.length;

	// covariance matrix and its eigen-decomposition
	const cxx = pts.reduce((s, p) => s + p[0] * p[0], 0) / (N - 1);
	const cyy = pts.reduce((s, p) => s + p[1] * p[1], 0) / (N - 1);
	const cxy = pts.reduce((s, p) => s + p[0] * p[1], 0) / (N - 1);
	const E = eig2(cxx, cxy, cxy, cyy);
	const pc1 = /** @type {number[]} */ (E.vectors[0]);
	const pc1deg = ((((Math.atan2(pc1[1], pc1[0]) * 180) / Math.PI) % 180) + 180) % 180;
	const totalVar = cxx + cyy;

	let deg = $state(100);
	let showPC = $state(false);

	const u = $derived([Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)]);
	const varAlong = $derived(pts.reduce((s, p) => s + (p[0] * u[0] + p[1] * u[1]) ** 2, 0) / (N - 1));
	const residual = $derived(pts.reduce((s, p) => s + (p[0] * u[1] - p[1] * u[0]) ** 2, 0) / (N - 1));

	/** @param {any} board */
	function setup(board) {
		const far = 10;
		const A = board.create('point', [() => far * u[0], () => far * u[1]], { visible: false });
		const B = board.create('point', [() => -far * u[0], () => -far * u[1]], { visible: false });
		board.create('segment', [A, B], { strokeColor: colors.blue, strokeWidth: 2.5, highlight: false });
		for (const p of pts) {
			const proj = () => p[0] * u[0] + p[1] * u[1];
			const F = board.create('point', [() => proj() * u[0], () => proj() * u[1]], { name: '', size: 2, color: colors.blue, fixed: true, showInfobox: false, highlight: false });
			board.create('segment', [p, F], { strokeColor: colors.red, strokeOpacity: 0.35, strokeWidth: 1, highlight: false });
			board.create('point', p, { name: '', size: 2.5, color: colors.ink, fixed: true, showInfobox: false, highlight: false });
		}
		const sd = E.values.map((v) => 2 * Math.sqrt(v));
		const pcs = [0, 1].map((k) => {
			const v = /** @type {number[]} */ (E.vectors[k]);
			return board.create('arrow', [[0, 0], [sd[k] * v[0], sd[k] * v[1]]], { strokeColor: colors.orange, strokeWidth: 4, fixed: true, highlight: false });
		});
		const update = () => pcs.forEach((a) => a.setAttribute({ visible: showPC }));
		update();
		return update;
	}
</script>

<JSXBoard bbox={[-5, 3.5, 5, -3.5]} height={380} keepAspectRatio {setup} deps={[deg, showPC]} caption="Black: data (centred). Blue dots: projections onto the blue line. Red: distances from the points to the line.">
	<Slider label="direction of the line" bind:value={deg} min={0} max={180} step={0.5} unit="°" />
	<label class="toggle"><input type="checkbox" bind:checked={showPC} /> show principal components (orange, length 2 standard deviations)</label>
	<div class="bars">
		<div class="bar"><span>variance along the line</span><div class="track"><div class="fill blue" style:width="{(100 * varAlong) / totalVar}%"></div></div><code>{fmt(varAlong, 3)}</code></div>
		<div class="bar"><span>mean squared distance to the line</span><div class="track"><div class="fill red" style:width="{(100 * residual) / totalVar}%"></div></div><code>{fmt(residual, 3)}</code></div>
	</div>
	<p class="note">
		The two always add up to the total variance {fmt(totalVar, 3)} (Pythagoras). Maximum variance {fmt(E.values[0], 3)} at {fmt(pc1deg, 1)}°: that line is the first principal component.
	</p>
</JSXBoard>

<style>
	.toggle {
		display: block;
		font-size: 0.9rem;
		margin: 0.2rem 0 0.5rem;
	}
	.bars {
		display: grid;
		gap: 0.35rem;
		font-size: 0.88rem;
	}
	.bar {
		display: grid;
		grid-template-columns: 15rem 1fr 4rem;
		align-items: center;
		gap: 0.6rem;
	}
	@media (max-width: 600px) {
		.bar {
			grid-template-columns: 1fr 4rem;
		}
		.bar span {
			grid-column: 1 / -1;
		}
	}
	.track {
		height: 0.7rem;
		background: #eef1f5;
		border-radius: 4px;
		overflow: hidden;
	}
	.fill {
		height: 100%;
	}
	.fill.blue {
		background: #3d7dd8;
	}
	.fill.red {
		background: #e05d5d;
	}
	code {
		text-align: right;
	}
	.note {
		margin: 0.4rem 0 0;
		font-size: 0.88rem;
		color: var(--text-muted);
	}
</style>
