<!--
	@component
	A DFT spectrum analyser. Two tones plus optional noise are sampled at 64 Hz;
	the plot shows the samples and the one-sided amplitude spectrum 2|X[k]|/N.
	Put a tone between bins to see leakage, then switch on the Hann window.
-->
<script>
	import { Plotly, Slider, Tex, colors } from '#components';

	const fs = 64;
	let logN = $state(6);
	let f1 = $state(8);
	let a1 = $state(1);
	let f2 = $state(20);
	let a2 = $state(0.5);
	let noise = $state(0);
	let hann = $state(false);

	const N = $derived(2 ** logN);

	// fixed pseudo-random noise so the picture does not flicker
	const frac = (/** @type {number} */ v) => v - Math.floor(v);
	const rand = Array.from({ length: 512 }, (_, i) => {
		const u1 = 1e-9 + frac(Math.sin(i * 12.9898 + 1) * 43758.5453);
		const u2 = frac(Math.sin(i * 78.233 + 2) * 24634.6345);
		return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
	});

	const samples = $derived(
		Array.from({ length: N }, (_, n) => {
			const t = n / fs;
			return a1 * Math.sin(2 * Math.PI * f1 * t) + a2 * Math.sin(2 * Math.PI * f2 * t) + noise * rand[n];
		})
	);

	const spectrum = $derived.by(() => {
		const w = samples.map((v, n) => (hann ? v * (1 - Math.cos((2 * Math.PI * n) / N)) : v));
		const out = [];
		for (let k = 0; k <= N / 2; k++) {
			let re = 0;
			let im = 0;
			for (let n = 0; n < N; n++) {
				const ang = (-2 * Math.PI * k * n) / N;
				re += w[n] * Math.cos(ang);
				im += w[n] * Math.sin(ang);
			}
			// one-sided amplitude; the Hann window as written has mean 1, so no extra gain correction
			out.push(((k === 0 || k === N / 2 ? 1 : 2) * Math.hypot(re, im)) / N);
		}
		return out;
	});

	const data = $derived([
		{
			x: samples.map((_, n) => n / fs),
			y: samples,
			type: 'scatter',
			mode: 'lines+markers',
			marker: { size: 4, color: colors.blue },
			line: { color: colors.blue, width: 1 },
			name: 'x[n]',
			xaxis: 'x',
			yaxis: 'y'
		},
		{
			x: spectrum.map((_, k) => (k * fs) / N),
			y: spectrum,
			type: 'bar',
			marker: { color: colors.red },
			name: '2|X[k]|/N',
			xaxis: 'x2',
			yaxis: 'y2'
		}
	]);

	const layout = $derived({
		grid: { rows: 2, columns: 1, pattern: 'independent', roworder: 'top to bottom' },
		xaxis: { title: { text: 'time (s)' } },
		yaxis: { range: [-2.5, 2.5] },
		xaxis2: { title: { text: 'frequency (Hz)' }, range: [-0.5, 32.5] },
		yaxis2: { range: [0, 1.25] },
		bargap: 0.3,
		showlegend: false,
		margin: { l: 40, r: 15, t: 10, b: 45 }
	});
</script>

<Plotly {data} {layout} height={440} caption="Top: N samples at fs = 64 Hz. Bottom: the one-sided DFT amplitude spectrum, with bins every fs/N Hz.">
	<Slider label="N = 2^m, m" bind:value={logN} min={4} max={8} step={1} />
	<Slider label="tone 1 frequency" bind:value={f1} min={0} max={32} step={0.25} unit=" Hz" />
	<Slider label="tone 1 amplitude" bind:value={a1} min={0} max={1} step={0.05} />
	<Slider label="tone 2 frequency" bind:value={f2} min={0} max={32} step={0.25} unit=" Hz" />
	<Slider label="tone 2 amplitude" bind:value={a2} min={0} max={1} step={0.05} />
	<Slider label="noise level" bind:value={noise} min={0} max={1} step={0.05} />
	<label class="check"><input type="checkbox" bind:checked={hann} /> Hann window</label>
	<Tex math={`N = ${N}, \\quad \\Delta f = f_s/N = ${(fs / N).toFixed(3)}\\text{ Hz}, \\quad \\text{record length } ${(N / fs).toFixed(2)}\\text{ s}`} />
</Plotly>

<style>
	.check {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		margin: 0.3rem 0;
		font-size: 0.9rem;
	}
</style>
