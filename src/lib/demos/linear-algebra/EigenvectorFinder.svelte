<!--
	@component
	Hunt for eigenvectors: turn a unit vector x around the circle and watch Ax.
	When Ax lands on the line through x, x is an eigenvector and Ax = λx.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';
	import { fmt, texMatrix, eig2 } from './spaces-linalg.js';

	const presets = [
		{ name: 'Symmetric', m: [2, 1, 1, 2] },
		{ name: 'Triangular', m: [3, 1, 0, 2] },
		{ name: 'Negative λ', m: [1, 2, 2, -2] },
		{ name: 'Shear', m: [1, 1, 0, 1] },
		{ name: 'Rotation', m: [0, -1, 1, 0] },
		{ name: 'Scaling 2I', m: [2, 0, 0, 2] }
	];
	let a = $state(2);
	let b = $state(1);
	let c = $state(1);
	let d = $state(2);
	let deg = $state(20);
	let showEigen = $state(false);
	let playing = $state(false);

	const th = $derived((deg * Math.PI) / 180);
	const x = $derived([Math.cos(th), Math.sin(th)]);
	const Ax = $derived([a * x[0] + b * x[1], c * x[0] + d * x[1]]);
	const cross = $derived(x[0] * Ax[1] - x[1] * Ax[0]);
	const lambda = $derived(x[0] * Ax[0] + x[1] * Ax[1]); // = λ when parallel, since |x| = 1
	const norm = $derived(Math.hypot(...Ax));
	const isEigen = $derived(norm < 1e-6 || Math.abs(cross) / norm < 0.012);
	const angle = $derived(norm < 1e-9 ? 0 : (Math.atan2(cross, lambda) * 180) / Math.PI);
	const eig = $derived(eig2(a, b, c, d));

	/** @param {number[]} m */
	function use(m) {
		[a, b, c, d] = m;
	}

	/** @type {number} */
	let frame = 0;
	function toggle() {
		playing = !playing;
		if (!playing) return cancelAnimationFrame(frame);
		let last = performance.now();
		const step = (/** @type {number} */ now) => {
			deg = (deg + ((now - last) / 1000) * 30) % 360;
			last = now;
			if (playing) frame = requestAnimationFrame(step);
		};
		frame = requestAnimationFrame(step);
	}
	$effect(() => () => cancelAnimationFrame(frame));

	/** @param {any} board */
	function setup(board) {
		board.create('circle', [[0, 0], 1], { strokeColor: colors.gray, strokeWidth: 1.2, fillOpacity: 0, fixed: true, highlight: false });
		board.create('curve', [(/** @type {number} */ t) => a * Math.cos(t) + b * Math.sin(t), (/** @type {number} */ t) => c * Math.cos(t) + d * Math.sin(t), 0, 2 * Math.PI], {
			strokeColor: colors.red,
			strokeWidth: 1.2,
			dash: 2,
			strokeOpacity: 0.6,
			highlight: false
		});
		const O = board.create('point', [0, 0], { visible: false });
		const far = 20;
		const L1 = board.create('point', [() => far * x[0], () => far * x[1]], { visible: false });
		const L2 = board.create('point', [() => -far * x[0], () => -far * x[1]], { visible: false });
		board.create('segment', [L1, L2], { strokeColor: colors.blue, strokeWidth: 1, dash: 1, strokeOpacity: 0.5, highlight: false });
		// eigen-directions (only for real eigenvalues)
		const eigLines = [0, 1].map((k) => {
			const P = board.create('point', [() => (eig.real && eig.vectors[k] ? far * eig.vectors[k][0] : 0), () => (eig.real && eig.vectors[k] ? far * eig.vectors[k][1] : 0)], { visible: false });
			const Q = board.create('point', [() => -P.X(), () => -P.Y()], { visible: false });
			return board.create('segment', [P, Q], { strokeColor: colors.green, strokeWidth: 2, strokeOpacity: 0.5, highlight: false });
		});
		const X = board.create('point', [() => x[0], () => x[1]], { visible: false });
		const Y = board.create('point', [() => Ax[0], () => Ax[1]], { visible: false });
		const xArrow = board.create('arrow', [O, X], { strokeColor: colors.blue, strokeWidth: 3.5, highlight: false });
		const yArrow = board.create('arrow', [O, Y], { strokeColor: colors.red, strokeWidth: 3.5, highlight: false });
		board.create('text', [() => 1.12 * x[0] - 0.1, () => 1.12 * x[1], 'x'], { color: colors.blue, fontSize: 16, fixed: true });
		board.create('text', [() => Ax[0] + 0.1, () => Ax[1] + 0.15, 'Ax'], { color: colors.red, fontSize: 16, fixed: true });
		const update = () => {
			eigLines.forEach((l) => l.setAttribute({ visible: showEigen }));
			xArrow.setAttribute({ strokeColor: isEigen ? colors.green : colors.blue });
			yArrow.setAttribute({ strokeColor: isEigen ? colors.green : colors.red });
		};
		update();
		return update;
	}
</script>

<JSXBoard
	bbox={[-4, 4, 4, -4]}
	height={420}
	keepAspectRatio
	{setup}
	deps={[a, b, c, d, deg, showEigen]}
	caption="Turn x around the unit circle (grey). Ax traces the dashed ellipse. When Ax lies on the dotted line through x, both arrows turn green."
>
	<div class="presets">
		{#each presets as p (p.name)}
			<button class="btn small ghost" onclick={() => use(p.m)}>{p.name}</button>
		{/each}
	</div>
	<Slider label="angle of x" bind:value={deg} min={0} max={360} step={0.5} unit="°" />
	<div class="row">
		<button class="btn small" onclick={toggle}>{playing ? 'Pause' : 'Sweep around'}</button>
		<label><input type="checkbox" bind:checked={showEigen} /> show eigen-directions</label>
	</div>
	<details>
		<summary>Edit the matrix</summary>
		<div class="grid2">
			<Slider label="a" bind:value={a} min={-3} max={3} step={0.25} />
			<Slider label="b" bind:value={b} min={-3} max={3} step={0.25} />
			<Slider label="c" bind:value={c} min={-3} max={3} step={0.25} />
			<Slider label="d" bind:value={d} min={-3} max={3} step={0.25} />
		</div>
	</details>
	<div class="readout">
		<Tex math={`A = ${texMatrix([[a, b], [c, d]])}`} />
		{#if isEigen}
			<span class="hit"><Tex math={`A\\mathbf{x} = ${fmt(lambda)}\\,\\mathbf{x}`} /> Eigenvector found! λ ≈ {fmt(lambda)}</span>
		{:else}
			<span>Angle from x to Ax: {fmt(angle, 1)}°</span>
		{/if}
	</div>
	<p class="note">
		{#if !eig.real}
			This matrix has no real eigenvalues (λ = {fmt(eig.re ?? 0)} ± {fmt(eig.im ?? 0)}i): Ax is never on the line through x.
		{:else if eig.vectors[0] === null}
			Every vector is an eigenvector here (λ = {fmt(eig.values[0])}).
		{:else}
			Eigenvalues: {fmt(eig.values[0])} and {fmt(eig.values[1])}.
			{#if Math.abs(eig.values[0] - eig.values[1]) < 1e-9}Only one eigen-direction: the matrix is defective.{/if}
		{/if}
	</p>
</JSXBoard>

<style>
	.presets,
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem 1rem;
		margin-bottom: 0.4rem;
		font-size: 0.9rem;
	}
	.presets {
		gap: 0.35rem;
	}
	details {
		margin: 0.3rem 0;
		font-size: 0.9rem;
	}
	.grid2 {
		display: grid;
		grid-template-columns: 1fr 1fr;
		column-gap: 1.5rem;
	}
	@media (max-width: 600px) {
		.grid2 {
			grid-template-columns: 1fr;
		}
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 1.2rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
	.hit {
		color: #2a9d8f;
		font-weight: 600;
	}
	.note {
		margin: 0.3rem 0 0;
		font-size: 0.88rem;
		color: var(--text-muted);
	}
</style>
