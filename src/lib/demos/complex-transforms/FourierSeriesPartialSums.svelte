<!--
	@component
	Partial sums of the Fourier series of a square, sawtooth or triangle wave.
	Raise N and watch the sum hug the target, except for the stubborn Gibbs
	overshoot next to each jump.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	/** @type {'square' | 'sawtooth' | 'triangle'} */
	let wave = $state('square');
	let N = $state(5);

	const PI = Math.PI;
	/** wrap to (−π, π] @param {number} x */
	const wrap = (x) => x - 2 * PI * Math.round(x / (2 * PI));

	/** the target wave, period 2π, amplitude 1 @param {number} x */
	function target(x) {
		const u = wrap(x);
		if (wave === 'square') return u === 0 || Math.abs(u) === PI ? 0 : Math.sign(u);
		if (wave === 'sawtooth') return u / PI;
		return 1 - (2 * Math.abs(u)) / PI;
	}

	/** sine/cosine coefficient of harmonic k @param {number} k */
	function coef(k) {
		if (wave === 'square') return k % 2 ? 4 / (PI * k) : 0;
		if (wave === 'sawtooth') return ((k % 2 ? 1 : -1) * 2) / (PI * k);
		return k % 2 ? 8 / (PI * PI * k * k) : 0;
	}

	/** partial sum up to harmonic N @param {number} x */
	function partial(x) {
		let s = 0;
		for (let k = 1; k <= N; k++) {
			const c = coef(k);
			if (c) s += wave === 'triangle' ? c * Math.cos(k * x) : c * Math.sin(k * x);
		}
		return s;
	}

	const peak = $derived.by(() => {
		void wave;
		let m = -Infinity;
		for (let i = 0; i <= 2000; i++) m = Math.max(m, partial(-PI + (2 * PI * i) / 2000));
		return m;
	});

	const formula = $derived(
		wave === 'square'
			? `\\frac{4}{\\pi}\\sum_{k\\ \\text{odd}}^{${N}} \\frac{\\sin kx}{k}`
			: wave === 'sawtooth'
				? `\\frac{2}{\\pi}\\sum_{k=1}^{${N}} (-1)^{k+1}\\frac{\\sin kx}{k}`
				: `\\frac{8}{\\pi^2}\\sum_{k\\ \\text{odd}}^{${N}} \\frac{\\cos kx}{k^2}`
	);

	/** @param {any} board */
	function setup(board) {
		board.create('functiongraph', [target, -7, 7], { strokeColor: colors.gray, strokeWidth: 1.5, dash: 2, highlight: false });
		board.create('functiongraph', [partial, -7, 7], {
			strokeColor: colors.blue,
			strokeWidth: 2.5,
			numberPointsHigh: 1600,
			numberPointsLow: 800,
			highlight: false
		});
		board.create('line', [[0, 1], [1, 1]], { strokeColor: colors.red, strokeWidth: 1, dash: 1, highlight: false });
	}
</script>

<JSXBoard bbox={[-7, 1.6, 7, -1.6]} height={320} {setup} deps={[N, wave]} caption="Dashed grey: the target wave. Blue: the sum of its first N harmonics.">
	<div class="buttons">
		<button class:on={wave === 'square'} onclick={() => (wave = 'square')}>square</button>
		<button class:on={wave === 'sawtooth'} onclick={() => (wave = 'sawtooth')}>sawtooth</button>
		<button class:on={wave === 'triangle'} onclick={() => (wave = 'triangle')}>triangle</button>
	</div>
	<Slider label="N" tex bind:value={N} min={1} max={60} step={1} />
	<div class="readout">
		<Tex math={`S_{${N}}(x) = ${formula}`} />
		<span>peak of the sum: <strong>{peak.toFixed(4)}</strong> (target peak 1)</span>
	</div>
</JSXBoard>

<style>
	.buttons {
		display: flex;
		gap: 0.4rem;
		margin-bottom: 0.4rem;
		font-size: 0.9rem;
	}
	button {
		font: inherit;
		padding: 0.15rem 0.6rem;
		border: 1px solid var(--border);
		border-radius: 999px;
		background: var(--surface);
		cursor: pointer;
	}
	button.on {
		background: var(--accent);
		border-color: var(--accent);
		color: #fff;
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: 1rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
</style>
