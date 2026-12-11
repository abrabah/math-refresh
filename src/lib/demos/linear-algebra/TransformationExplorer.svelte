<!--
	@component
	A 2×2 matrix editor. The grid, the unit square, a smiley face and the basis vectors
	are transformed by A = [a b; c d]. Columns of A are where e1 and e2 land.
	Props: initial = [a, b, c, d], presets = show preset buttons.
-->
<script>
	import { untrack } from 'svelte';
	import { JSXBoard, Slider, Tex, colors } from '#components';
	import { fmt, texMatrix } from './spaces-linalg.js';

	let { initial = [1, 0, 0, 1], presets = true } = $props();

	const start = untrack(() => initial);
	let a = $state(start[0]);
	let b = $state(start[1]);
	let c = $state(start[2]);
	let d = $state(start[3]);

	const det = $derived(a * d - b * c);
	const s = Math.SQRT1_2;
	const presetList = [
		{ name: 'Identity', m: [1, 0, 0, 1] },
		{ name: 'Rotate 45°', m: [s, -s, s, s] },
		{ name: 'Rotate 90°', m: [0, -1, 1, 0] },
		{ name: 'Scale', m: [2, 0, 0, 0.5] },
		{ name: 'Shear', m: [1, 1, 0, 1] },
		{ name: 'Reflect in y = x', m: [0, 1, 1, 0] },
		{ name: 'Project onto x-axis', m: [1, 0, 0, 0] },
		{ name: 'Squash to a line', m: [1, 2, 0.5, 1] }
	];
	function use(/** @type {number[]} */ m) {
		[a, b, c, d] = m;
	}

	/** image of (x, y) under the current matrix */
	const T = (/** @type {number} */ x, /** @type {number} */ y) => [a * x + b * y, c * x + d * y];

	/** @param {any} board */
	function setup(board) {
		const N = 6;
		for (let i = -N; i <= N; i++) {
			const style = { strokeColor: i === 0 ? '#7aa7e6' : '#bcd3f3', strokeWidth: i === 0 ? 1.6 : 1, fixed: true, highlight: false };
			board.create('curve', [(/** @type {number} */ t) => T(i, t)[0], (/** @type {number} */ t) => T(i, t)[1], -N, N], style);
			board.create('curve', [(/** @type {number} */ t) => T(t, i)[0], (/** @type {number} */ t) => T(t, i)[1], -N, N], style);
		}
		// ghost of the original unit square
		board.create('polygon', [[0, 0], [1, 0], [1, 1], [0, 1]], {
			fillOpacity: 0,
			borders: { strokeColor: colors.gray, dash: 2, strokeWidth: 1 },
			vertices: { visible: false },
			fixed: true,
			highlight: false
		});
		// transformed unit square
		const corners = [
			[0, 0],
			[1, 0],
			[1, 1],
			[0, 1]
		].map(([x, y]) => board.create('point', [() => T(x, y)[0], () => T(x, y)[1]], { visible: false }));
		board.create('polygon', corners, {
			fillColor: colors.gold,
			fillOpacity: 0.18,
			borders: { strokeColor: colors.gold, strokeWidth: 1.5 },
			vertices: { visible: false },
			highlight: false
		});
		// smiley face inside the unit square
		/** @param {number} cx @param {number} cy @param {number} r @param {number} t0 @param {number} t1 @param {string} col */
		const arc = (cx, cy, r, t0, t1, col) =>
			board.create(
				'curve',
				[(/** @type {number} */ t) => T(cx + r * Math.cos(t), cy + r * Math.sin(t))[0], (/** @type {number} */ t) => T(cx + r * Math.cos(t), cy + r * Math.sin(t))[1], t0, t1],
				{ strokeColor: col, strokeWidth: 2.2, highlight: false }
			);
		arc(0.5, 0.5, 0.42, 0, 2 * Math.PI, colors.ink);
		arc(0.36, 0.62, 0.06, 0, 2 * Math.PI, colors.ink);
		arc(0.64, 0.62, 0.06, 0, 2 * Math.PI, colors.ink);
		arc(0.5, 0.5, 0.25, Math.PI + 0.55, 2 * Math.PI - 0.55, colors.red);
		// basis vectors
		const O = board.create('point', [0, 0], { visible: false });
		const E1 = board.create('point', [() => a, () => c], { visible: false });
		const E2 = board.create('point', [() => b, () => d], { visible: false });
		board.create('arrow', [O, E1], { strokeColor: colors.red, strokeWidth: 3.5, highlight: false });
		board.create('arrow', [O, E2], { strokeColor: colors.green, strokeWidth: 3.5, highlight: false });
		board.create('text', [() => a + 0.12, () => c + 0.12, 'Ae₁'], { color: colors.red, fontSize: 15, fixed: true });
		board.create('text', [() => b + 0.12, () => d + 0.12, 'Ae₂'], { color: colors.green, fontSize: 15, fixed: true });
	}
</script>

<JSXBoard
	bbox={[-4, 4, 4, -4]}
	height={420}
	keepAspectRatio
	{setup}
	deps={[a, b, c, d]}
	caption="Blue grid and yellow square: the plane after the transformation. Dashed grey: the original unit square. Red and green arrows: where e₁ and e₂ land, which are the columns of A."
>
	{#if presets}
		<div class="presets">
			{#each presetList as p (p.name)}
				<button class="btn small ghost" onclick={() => use(p.m)}>{p.name}</button>
			{/each}
		</div>
	{/if}
	<div class="grid2">
		<Slider label="a" bind:value={a} min={-2} max={2} step={0.05} />
		<Slider label="b" bind:value={b} min={-2} max={2} step={0.05} />
		<Slider label="c" bind:value={c} min={-2} max={2} step={0.05} />
		<Slider label="d" bind:value={d} min={-2} max={2} step={0.05} />
	</div>
	<div class="readout">
		<Tex math={`A = ${texMatrix([[a, b], [c, d]])}`} />
		<Tex math={`\\det A = ${fmt(det, 3)}`} />
		<span class="note">
			{#if Math.abs(det) < 1e-9}
				Area collapses to zero: the plane is squashed onto a line (or a point).
			{:else if det < 0}
				Areas scale by {fmt(Math.abs(det), 3)}, and orientation flips (the smiley is mirrored).
			{:else}
				Areas scale by {fmt(det, 3)}, orientation kept.
			{/if}
		</span>
	</div>
</JSXBoard>

<style>
	.presets {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
		margin-bottom: 0.5rem;
	}
	.grid2 {
		display: grid;
		grid-template-columns: 1fr 1fr;
		column-gap: 1.5rem;
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 1.2rem;
		margin-top: 0.5rem;
		font-size: 0.95rem;
	}
	.note {
		color: var(--text-muted);
		font-size: 0.9rem;
	}
	@media (max-width: 600px) {
		.grid2 {
			grid-template-columns: 1fr;
		}
	}
</style>
