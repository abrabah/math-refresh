<!--
	@component
	The SVD as rotate → stretch → rotate. Every 2×2 matrix A = UΣVᵀ turns the unit circle into
	an ellipse: Vᵀ rotates the right singular vectors v1, v2 onto the axes, Σ stretches by σ1, σ2,
	and U rotates the result into place. Slide through the three stages.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';
	import { fmt, texMatrix, svd2 } from './spaces-linalg.js';

	const presets = [
		{ name: 'Lesson example', m: [3, 0, 4, 5] },
		{ name: 'Gentle', m: [1.2, 0.8, 0.3, 1.4] },
		{ name: 'Shear', m: [1, 1, 0, 1] },
		{ name: 'Rank 1', m: [1, 2, 0.5, 1] },
		{ name: 'With reflection', m: [1, 2, 2, -1] }
	];
	let a = $state(1.2);
	let b = $state(0.8);
	let c = $state(0.3);
	let d = $state(1.4);
	let s = $state(0);
	let playing = $state(false);

	const S = $derived(svd2(a, b, c, d));
	const s2signed = $derived(S.flip ? -S.s2 : S.s2);

	/** current matrix M(s), as [m11, m12, m21, m22] */
	const M = $derived.by(() => {
		const rot = (/** @type {number} */ t) => [Math.cos(t), -Math.sin(t), Math.sin(t), Math.cos(t)];
		const mul = (/** @type {number[]} */ X, /** @type {number[]} */ Y) => [
			X[0] * Y[0] + X[1] * Y[2],
			X[0] * Y[1] + X[1] * Y[3],
			X[2] * Y[0] + X[3] * Y[2],
			X[2] * Y[1] + X[3] * Y[3]
		];
		if (s <= 1) return rot(-S.theta * s);
		const Vt = rot(-S.theta);
		if (s <= 2) {
			const t = s - 1;
			return mul([1 + (S.s1 - 1) * t, 0, 0, 1 + (s2signed - 1) * t], Vt);
		}
		return mul(rot(S.phi * (s - 2)), mul([S.s1, 0, 0, s2signed], Vt));
	});
	const stage = $derived(s < 0.5 ? 'the unit circle and the right singular vectors v₁, v₂' : s <= 1 ? 'Vᵀ rotates v₁, v₂ onto the axes' : s <= 2 ? 'Σ stretches the axes by σ₁ and σ₂' : 'U rotates the ellipse into place: the result is Ax');

	/** @param {number[]} m */
	function use(m) {
		[a, b, c, d] = m;
		s = 0;
	}

	/** @type {number} */
	let frame = 0;
	function play() {
		if (playing) {
			playing = false;
			return cancelAnimationFrame(frame);
		}
		playing = true;
		if (s >= 3) s = 0;
		let last = performance.now();
		const tick = (/** @type {number} */ now) => {
			s = Math.min(3, s + (now - last) / 1500);
			last = now;
			if (s < 3 && playing) frame = requestAnimationFrame(tick);
			else playing = false;
		};
		frame = requestAnimationFrame(tick);
	}
	$effect(() => () => cancelAnimationFrame(frame));

	/** @param {any} board */
	function setup(board) {
		const app = (/** @type {number} */ x, /** @type {number} */ y) => [M[0] * x + M[1] * y, M[2] * x + M[3] * y];
		board.create('circle', [[0, 0], 1], { strokeColor: colors.gray, strokeOpacity: 0.5, dash: 1, fillOpacity: 0, fixed: true, highlight: false });
		// final ellipse A(circle), for reference
		board.create('curve', [(/** @type {number} */ t) => a * Math.cos(t) + b * Math.sin(t), (/** @type {number} */ t) => c * Math.cos(t) + d * Math.sin(t), 0, 2 * Math.PI], {
			strokeColor: colors.gray,
			dash: 2,
			strokeWidth: 1.2,
			highlight: false
		});
		board.create('curve', [(/** @type {number} */ t) => app(Math.cos(t), Math.sin(t))[0], (/** @type {number} */ t) => app(Math.cos(t), Math.sin(t))[1], 0, 2 * Math.PI], {
			strokeColor: colors.blue,
			strokeWidth: 3,
			fillColor: colors.blue,
			fillOpacity: 0.08,
			highlight: false
		});
		const O = board.create('point', [0, 0], { visible: false });
		const tip = (/** @type {() => number[]} */ f) => board.create('point', [() => app(...f())[0], () => app(...f())[1]], { visible: false });
		const T1 = tip(() => S.v1);
		const T2 = tip(() => S.v2);
		board.create('arrow', [O, T1], { strokeColor: colors.red, strokeWidth: 3.5 });
		board.create('arrow', [O, T2], { strokeColor: colors.green, strokeWidth: 3.5 });
		board.create('text', [() => T1.X() * 1.08 + 0.05, () => T1.Y() * 1.08 + 0.05, () => (s < 1 ? 'v₁' : s >= 3 ? 'σ₁u₁' : '')], { color: colors.red, fontSize: 15 });
		board.create('text', [() => T2.X() * 1.08 + 0.05, () => T2.Y() * 1.08 + 0.05, () => (s < 1 ? 'v₂' : s >= 3 ? 'σ₂u₂' : '')], { color: colors.green, fontSize: 15 });
		const update = () => {
			const r = Math.max(1.3, S.s1 * 1.2, Math.hypot(a, c) * 1.1, Math.hypot(b, d) * 1.1);
			board.setBoundingBox([-r, r, r, -r], true);
		};
		update();
		return update;
	}
</script>

<JSXBoard bbox={[-3, 3, 3, -3]} height={420} keepAspectRatio {setup} deps={[a, b, c, d, s]} caption="Blue: the unit circle part-way through x ↦ UΣVᵀx. Dashed grey: the final ellipse Ax. Red and green: the images of v₁ and v₂.">
	<div class="presets">
		{#each presets as p (p.name)}
			<button class="btn small ghost" onclick={() => use(p.m)}>{p.name}</button>
		{/each}
	</div>
	<Slider label="stage" bind:value={s} min={0} max={3} step={0.01} digits={2} />
	<div class="row">
		<button class="btn small primary" onclick={play}>{playing ? 'Pause' : 'Play'}</button>
		<span class="stage">{stage}</span>
	</div>
	<details>
		<summary>Edit the matrix</summary>
		<div class="grid2">
			<Slider label="a" bind:value={a} min={-3} max={5} step={0.1} />
			<Slider label="b" bind:value={b} min={-3} max={5} step={0.1} />
			<Slider label="c" bind:value={c} min={-3} max={5} step={0.1} />
			<Slider label="d" bind:value={d} min={-3} max={5} step={0.1} />
		</div>
	</details>
	<div class="readout">
		<Tex math={`A = ${texMatrix([[a, b], [c, d]])}`} />
		<Tex math={`\\sigma_1 = ${fmt(S.s1, 3)},\\ \\sigma_2 = ${fmt(S.s2, 3)}`} />
		<Tex math={`U = ${texMatrix([[S.u1[0], S.u2[0]], [S.u1[1], S.u2[1]]], 3)},\\ V = ${texMatrix([[S.v1[0], S.v2[0]], [S.v1[1], S.v2[1]]], 3)}`} />
	</div>
	{#if S.flip}<p class="note">det A &lt; 0, so U includes a reflection: during the stretch stage the second axis passes through zero and flips.</p>{/if}
</JSXBoard>

<style>
	.presets,
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem 1rem;
		margin-bottom: 0.35rem;
		font-size: 0.9rem;
	}
	.presets {
		gap: 0.35rem;
	}
	.stage {
		color: var(--text-muted);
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
		gap: 0.6rem 1.4rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
	.note {
		margin: 0.3rem 0 0;
		font-size: 0.88rem;
		color: var(--text-muted);
	}
</style>
