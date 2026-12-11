<!--
	@component
	The Laplace transform as an area: pick a signal f(t) and a real value of s.
	The demo draws f(t) (dashed) and the damped integrand f(t)·e^{-st} (blue, shaded).
	The shaded area is F(s). When s is too small the integrand does not die out and
	the integral diverges.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	/** Signals with their transforms and abscissa of convergence. */
	const signals = [
		{ key: 'one', label: '1', tex: '1', f: (/** @type {number} */ t) => 1, F: (/** @type {number} */ s) => 1 / s, Ftex: '\\frac{1}{s}', sigma: 0 },
		{ key: 'exp', label: 'e^(−t)', tex: 'e^{-t}', f: (/** @type {number} */ t) => Math.exp(-t), F: (/** @type {number} */ s) => 1 / (s + 1), Ftex: '\\frac{1}{s+1}', sigma: -1 },
		{ key: 'grow', label: 'e^(0.5t)', tex: 'e^{0.5t}', f: (/** @type {number} */ t) => Math.exp(0.5 * t), F: (/** @type {number} */ s) => 1 / (s - 0.5), Ftex: '\\frac{1}{s-0.5}', sigma: 0.5 },
		{ key: 'ramp', label: 't', tex: 't', f: (/** @type {number} */ t) => t, F: (/** @type {number} */ s) => 1 / (s * s), Ftex: '\\frac{1}{s^2}', sigma: 0 },
		{ key: 'sin', label: 'sin 2t', tex: '\\sin 2t', f: (/** @type {number} */ t) => Math.sin(2 * t), F: (/** @type {number} */ s) => 2 / (s * s + 4), Ftex: '\\frac{2}{s^2+4}', sigma: 0 }
	];

	let idx = $state(0);
	let s = $state(1);
	const sig = $derived(signals[idx]);

	/** Simpson's rule for the integrand on [0, T]. */
	function area(/** @type {number} */ T) {
		const n = 2000;
		const h = T / n;
		const g = (/** @type {number} */ t) => sig.f(t) * Math.exp(-s * t);
		let sum = g(0) + g(T);
		for (let k = 1; k < n; k++) sum += (k % 2 ? 4 : 2) * g(k * h);
		return (sum * h) / 3;
	}
	const area10 = $derived(area(10));
	const converges = $derived(s > sig.sigma + 1e-9);
	const exact = $derived(converges ? sig.F(s) : NaN);

	/** @param {any} board */
	function setup(board) {
		board.create('functiongraph', [(/** @type {number} */ t) => sig.f(t), 0, 12], {
			strokeColor: colors.gray,
			dash: 2,
			strokeWidth: 1.5,
			highlight: false
		});
		const g = board.create('functiongraph', [(/** @type {number} */ t) => sig.f(t) * Math.exp(-s * t), 0, 12], {
			strokeColor: colors.blue,
			highlight: false
		});
		board.create('integral', [[0, 10], g], {
			fillColor: colors.blue,
			fillOpacity: 0.18,
			label: { visible: false },
			curveLeft: { visible: false },
			curveRight: { visible: false },
			baseLeft: { visible: false },
			baseRight: { visible: false },
			highlight: false
		});
	}

	const fmt = (/** @type {number} */ v) => (Math.abs(v) > 9999 ? v.toExponential(2) : v.toFixed(4));
</script>

<JSXBoard bbox={[-0.6, 2.4, 10.5, -1.3]} height={340} {setup} deps={[s, idx]} caption="Dashed: the signal f(t). Blue: the integrand f(t)·e^(−st). The shaded area (up to t = 10) approximates F(s).">
	<div class="buttons">
		<span>Signal:</span>
		{#each signals as sg, i (sg.key)}
			<button class:active={i === idx} onclick={() => (idx = i)}><Tex math={sg.tex} /></button>
		{/each}
	</div>
	<Slider label="s" tex bind:value={s} min={-1} max={4} step={0.05} />
	<div class="readout">
		<span><Tex math={`\\int_0^{10} f(t)e^{-${s.toFixed(2)}t}\\,dt \\approx ${fmt(area10)}`} /></span>
		{#if converges}
			<span class="ok"><Tex math={`F(${s.toFixed(2)}) = ${sig.Ftex.replaceAll('s', `(${s.toFixed(2)})`)} = ${fmt(exact)}`} /></span>
		{:else}
			<span class="bad">The integral to ∞ diverges: s must exceed <Tex math={String(sig.sigma)} />.</span>
		{/if}
	</div>
</JSXBoard>

<style>
	.buttons {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem;
		margin-bottom: 0.4rem;
		font-size: 0.9rem;
	}
	button {
		border: 1px solid var(--border);
		background: var(--surface);
		border-radius: 6px;
		padding: 0.15rem 0.6rem;
		cursor: pointer;
	}
	button.active {
		border-color: var(--accent);
		background: var(--accent);
		color: #fff;
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 1rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
	.ok {
		color: #2a9d8f;
	}
	.bad {
		color: #e05d5d;
	}
</style>
