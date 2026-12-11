<!--
	@component
	Improper integrals of y = 1/x^p. "Tail" mode: ∫_1^b with b → ∞. "Spike" mode: ∫_ε^1 with ε → 0⁺.
	The lower board plots the accumulated area against log₁₀ of the moving limit, so you can see
	whether it levels off (converges) or keeps climbing (diverges).
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let mode = $state(/** @type {'tail' | 'spike'} */ ('tail'));
	let p = $state(2);
	let s = $state(1);

	/** moving limit for exponent k */
	const limitAt = (/** @type {number} */ k) => (mode === 'tail' ? 10 ** k : 10 ** -k);
	/** area as a function of k = log10 of the moving limit */
	function areaAt(/** @type {number} */ k) {
		const L = limitAt(k);
		if (Math.abs(p - 1) < 1e-9) return mode === 'tail' ? Math.log(L) : -Math.log(L);
		return mode === 'tail' ? (L ** (1 - p) - 1) / (1 - p) : (1 - L ** (1 - p)) / (1 - p);
	}
	const L = $derived(limitAt(s));
	const area = $derived(areaAt(s));
	const converges = $derived(mode === 'tail' ? p > 1 + 1e-9 : p < 1 - 1e-9);
	const limitValue = $derived(mode === 'tail' ? 1 / (p - 1) : 1 / (1 - p));
	const fmtL = (/** @type {number} */ v) => (v >= 1000 ? v.toExponential(1).replace('e+', '\\times 10^{') + '}' : v < 0.001 ? v.toExponential(1).replace('e-', '\\times 10^{-') + '}' : v.toPrecision(3));

	const g = (/** @type {number} */ x) => x ** -p;

	/** @param {any} board */
	function setupCurve(board) {
		board.create('functiongraph', [g, 0.02, 12], { strokeColor: colors.ink, highlight: false });
		const shade = board.create('curve', [[0], [0]], { fillColor: colors.blue, fillOpacity: 0.35, strokeWidth: 0, highlight: false });
		shade.updateDataArray = function () {
			const lo = mode === 'tail' ? 1 : Math.max(L, 0.002);
			const hi = mode === 'tail' ? Math.min(L, 12) : 1;
			const xs = [lo];
			const ys = [0];
			for (let i = 0; i <= 200; i++) {
				// geometric spacing resolves the spike near 0
				const x = lo * (hi / lo) ** (i / 200);
				xs.push(x);
				ys.push(Math.min(g(x), 50));
			}
			xs.push(hi, lo);
			ys.push(0, 0);
			this.dataX = xs;
			this.dataY = ys;
		};
		board.create('line', [[1, 0], [1, 1]], { straightFirst: true, straightLast: true, strokeColor: colors.gray, strokeWidth: 1, dash: 1, fixed: true, highlight: false });
	}

	/** @param {any} board */
	function setupArea(board) {
		board.create('functiongraph', [areaAt, 0, 6], { strokeColor: colors.blue, highlight: false });
		board.create('point', [() => s, () => Math.min(area, 1e3)], { name: '', fixed: true, size: 4, color: colors.red });
		board.create('functiongraph', [() => (converges ? limitValue : NaN), -0.5, 6.5], { strokeColor: colors.green, dash: 2, strokeWidth: 1.5, highlight: false });
	}
</script>

<div class="modes">
	<button class:active={mode === 'tail'} onclick={() => (mode = 'tail')}>Infinite interval: ∫₁^b, b → ∞</button>
	<button class:active={mode === 'spike'} onclick={() => (mode = 'spike')}>Infinite spike: ∫_ε^1, ε → 0⁺</button>
</div>

<JSXBoard bbox={[-0.4, 3.2, 8, -0.4]} height={260} setup={setupCurve} deps={[mode, p, s]} caption="Shaded: the area accumulated so far under y = 1/xᵖ.">
	<Slider label="p" tex bind:value={p} min={0.3} max={2.5} step={0.05} />
	<Slider label={mode === 'tail' ? '\\log_{10} b' : '-\\log_{10} \\varepsilon'} tex bind:value={s} min={0} max={6} step={0.05} />
	<div class="readout">
		<Tex
			math={mode === 'tail'
				? `\\int_1^{${fmtL(L)}} \\frac{dx}{x^{${p.toFixed(2)}}} = ${area.toFixed(4)}`
				: `\\int_{${fmtL(L)}}^{1} \\frac{dx}{x^{${p.toFixed(2)}}} = ${area.toFixed(4)}`}
		/>
		<span class={converges ? 'ok' : 'bad'}>
			{#if converges}
				<Tex math={`\\text{converges to } ${limitValue.toFixed(4)}`} />
			{:else}
				<Tex math={'\\text{diverges: grows without bound}'} />
			{/if}
		</span>
	</div>
</JSXBoard>

<JSXBoard bbox={[-0.3, 8, 6.3, -0.8]} height={220} setup={setupArea} deps={[mode, p, s]} caption="Accumulated area (vertical) against the exponent on the slider (horizontal). Dashed green: the limit, when it exists." />

<style>
	.modes {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-top: 1.5rem;
	}
	button {
		font: 0.85rem var(--font-ui);
		padding: 0.25rem 0.6rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
		color: inherit;
		cursor: pointer;
	}
	button.active {
		background: var(--accent);
		border-color: var(--accent);
		color: #fff;
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.8rem;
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
