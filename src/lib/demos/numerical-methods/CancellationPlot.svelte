<!--
	@component
	Catastrophic cancellation: (1 - cos x)/x² computed naively vs. the equivalent
	2 sin²(x/2)/x², for x from 1 down to 1e-10 (log scale). The true limit is 1/2.
-->
<script>
	import { Plotly, colors } from '#components';

	const xs = [];
	for (let p = 0; p <= 10; p += 0.02) xs.push(10 ** -p);
	const naive = xs.map((x) => (1 - Math.cos(x)) / (x * x));
	const stable = xs.map((x) => (2 * Math.sin(x / 2) ** 2) / (x * x));

	const data = [
		{ x: xs, y: naive, name: '(1 − cos x)/x²  (naive)', mode: 'lines', line: { color: colors.red, width: 2 } },
		{ x: xs, y: stable, name: '2 sin²(x/2)/x²  (rewritten)', mode: 'lines', line: { color: colors.blue, width: 3 } }
	];
	const layout = {
		xaxis: { type: 'log', title: { text: 'x' }, exponentformat: 'power', autorange: 'reversed' },
		yaxis: { title: { text: 'computed value' }, range: [-0.05, 1.1] },
		legend: { x: 0.02, y: 0.98, bgcolor: 'rgba(255,255,255,0.8)' }
	};
</script>

<Plotly
	{data}
	{layout}
	height={340}
	caption="Both formulas are mathematically equal and tend to 1/2. In floating point, the naive one starts losing digits once x is below about 1e-4, visibly falls apart below about 1e-7, and is exactly 0 below about 1e-8."
/>
