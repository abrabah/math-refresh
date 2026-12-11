<!--
	@component
	A rectangular pulse and its Fourier transform. Narrow pulse ⇒ wide spectrum.
	Delaying the pulse leaves |X(f)| alone but twists the phase (real part shown dashed).
-->
<script>
	import { Plotly, Slider, Tex, colors } from '#components';

	let width = $state(1);
	let delay = $state(0);

	const ts = Array.from({ length: 801 }, (_, i) => -4 + (8 * i) / 800);
	const fs = Array.from({ length: 1201 }, (_, i) => -6 + (12 * i) / 1200);

	/** X(f) = T sinc(fT) e^{-j2πf t0}, with sinc(u) = sin(πu)/(πu) */
	const spectrum = $derived(
		fs.map((f) => {
			const u = Math.PI * f * width;
			const mag = Math.abs(u) < 1e-9 ? width : (width * Math.sin(u)) / u;
			const ph = -2 * Math.PI * f * delay;
			return { abs: Math.abs(mag), re: mag * Math.cos(ph) };
		})
	);

	const data = $derived([
		{
			x: ts,
			y: ts.map((t) => (Math.abs(t - delay) <= width / 2 ? 1 : 0)),
			type: 'scatter',
			mode: 'lines',
			line: { color: colors.blue, width: 2.5, shape: 'hv' },
			name: 'x(t)',
			xaxis: 'x',
			yaxis: 'y'
		},
		{
			x: fs,
			y: spectrum.map((s) => s.abs),
			type: 'scatter',
			mode: 'lines',
			line: { color: colors.red, width: 2.5 },
			name: '|X(f)|',
			xaxis: 'x2',
			yaxis: 'y2'
		},
		{
			x: fs,
			y: spectrum.map((s) => s.re),
			type: 'scatter',
			mode: 'lines',
			line: { color: colors.green, width: 1.5, dash: 'dot' },
			name: 'Re X(f)',
			xaxis: 'x2',
			yaxis: 'y2'
		}
	]);

	const layout = {
		grid: { rows: 1, columns: 2, pattern: 'independent' },
		xaxis: { title: { text: 't (s)' }, range: [-4, 4] },
		yaxis: { range: [-0.2, 1.3] },
		xaxis2: { title: { text: 'f (Hz)' }, range: [-6, 6] },
		yaxis2: { autorange: true },
		legend: { orientation: 'h', y: 1.12 },
		margin: { l: 40, r: 15, t: 30, b: 45 }
	};
</script>

<Plotly {data} {layout} height={320} caption="Left: a pulse of width T. Right: its spectrum. The first zeros sit at f = ±1/T.">
	<Slider label="T" tex bind:value={width} min={0.2} max={4} step={0.05} unit=" s" />
	<Slider label="t_0" tex bind:value={delay} min={-2} max={2} step={0.05} unit=" s" />
	<Tex math={`X(f) = T\\,\\frac{\\sin(\\pi f T)}{\\pi f T}\\,e^{-j2\\pi f t_0}, \\qquad X(0) = ${width.toFixed(2)}, \\quad \\text{first zero at } f = ${(1 / width).toFixed(2)}\\text{ Hz}`} />
</Plotly>
