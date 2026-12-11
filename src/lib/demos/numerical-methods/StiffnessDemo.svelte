<!--
	@component
	Stability of explicit vs implicit Euler on the test equation y' = λy, y(0) = 1.
	Forward Euler multiplies by (1 + hλ) each step and blows up when |1 + hλ| > 1;
	backward Euler multiplies by 1/(1 - hλ) and decays for every h > 0.
-->
<script>
	import { Plotly, Slider, Tex, colors } from '#components';

	let h = $state(0.1);
	let lam = $state(-15);
	const T = 1.5;

	const fine = Array.from({ length: 301 }, (_, i) => (T * i) / 300);
	const exactY = $derived(fine.map((t) => Math.exp(lam * t)));

	const n = $derived(Math.max(1, Math.round(T / h)));
	const ts = $derived(Array.from({ length: n + 1 }, (_, k) => k * h));
	const fwdFactor = $derived(1 + h * lam);
	const bwdFactor = $derived(1 / (1 - h * lam));
	const fwd = $derived(ts.map((_, k) => fwdFactor ** k));
	const bwd = $derived(ts.map((_, k) => bwdFactor ** k));

	const data = $derived([
		{ x: fine, y: exactY, name: 'exact e^(λt)', mode: 'lines', line: { color: colors.gray, width: 3 } },
		{ x: ts, y: fwd, name: 'forward (explicit) Euler', mode: 'lines+markers', line: { color: colors.red } },
		{ x: ts, y: bwd, name: 'backward (implicit) Euler', mode: 'lines+markers', line: { color: colors.blue } }
	]);
	const layout = {
		xaxis: { title: { text: 't' }, range: [0, T] },
		yaxis: { title: { text: 'y' }, range: [-2.5, 2.5] },
		legend: { x: 0.45, y: 0.98 }
	};
</script>

<Plotly {data} {layout} height={320} caption="Forward Euler is stable only if h < 2/|λ|. Backward Euler is stable for every step size.">
	<Slider label="h" tex bind:value={h} min={0.01} max={0.3} step={0.005} />
	<Slider label="\lambda" tex bind:value={lam} min={-40} max={-1} step={1} />
	<div class="readout">
		<Tex math={`h\\lambda = ${(h * lam).toFixed(3)}`} />
		<span class:bad={Math.abs(fwdFactor) > 1}><Tex math={`\\text{forward factor } 1 + h\\lambda = ${fwdFactor.toFixed(3)}`} /></span>
		<Tex math={`\\text{backward factor } \\tfrac{1}{1 - h\\lambda} = ${bwdFactor.toFixed(3)}`} />
		<Tex math={`\\text{limit } 2/\\lvert\\lambda\\rvert = ${(2 / Math.abs(lam)).toFixed(3)}`} />
	</div>
</Plotly>

<style>
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.6rem;
		margin-top: 0.3rem;
		font-size: 0.9rem;
	}
	.bad {
		color: #e05d5d;
		font-weight: 600;
	}
</style>
