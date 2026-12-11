<!--
	@component
	The normal distribution N(μ, σ²) with sliders for μ and σ, a shaded
	probability between two bounds (with their z-scores), and an optional
	overlay of the 68–95–99.7 bands.

	<NormalExplorer mu={170} sigma={7} muRange={[150, 190]} sigmaRange={[2, 15]} xRange={[130, 210]} unit="cm" />
-->
<script>
	import { untrack } from 'svelte';
	import { Plotly, Slider, Tex, colors } from '#components';
	import { normalPdf, phi, fmt } from './describe-prob-math.js';

	let {
		mu: mu0 = 0,
		sigma: sigma0 = 1,
		muRange = [-3, 3],
		sigmaRange = [0.3, 3],
		xRange = [-6, 6],
		lo: lo0 = -1,
		hi: hi0 = 1,
		step = 0.1,
		unit = ''
	} = $props();

	let mu = $state(untrack(() => mu0));
	let sigma = $state(untrack(() => sigma0));
	let lo = $state(untrack(() => lo0));
	let hi = $state(untrack(() => hi0));
	let bands = $state(false);

	const L = $derived(Math.min(lo, hi));
	const H = $derived(Math.max(lo, hi));
	const zL = $derived((L - mu) / sigma);
	const zH = $derived((H - mu) / sigma);
	const prob = $derived(phi(zH) - phi(zL));

	const xs = $derived(Array.from({ length: 401 }, (_, i) => xRange[0] + ((xRange[1] - xRange[0]) * i) / 400));
	const shadeX = $derived([L, ...xs.filter((x) => x > L && x < H), H]);
	const peak = $derived(normalPdf(mu, mu, sigma));
	// fixed vertical scale (based on the starting σ) so you can see the curve get taller or flatter
	const ymax = untrack(() => normalPdf(0, 0, sigma0) * 1.6);

	/** @param {number} k */
	const band = (k) => [mu - k * sigma, ...xs.filter((x) => x > mu - k * sigma && x < mu + k * sigma), mu + k * sigma];
	const bandColors = ['rgba(42,157,143,0.35)', 'rgba(42,157,143,0.22)', 'rgba(42,157,143,0.12)'];

	const data = $derived([
		...(bands
			? [3, 2, 1].map((k) => {
					const bx = band(k);
					return {
						type: 'scatter',
						mode: 'lines',
						x: bx,
						y: bx.map((x) => normalPdf(x, mu, sigma)),
						fill: 'tozeroy',
						fillcolor: bandColors[k - 1],
						line: { width: 0 },
						hoverinfo: 'skip'
					};
				})
			: [
					{
						type: 'scatter',
						mode: 'lines',
						x: shadeX,
						y: shadeX.map((x) => normalPdf(x, mu, sigma)),
						fill: 'tozeroy',
						fillcolor: 'rgba(212,160,23,0.45)',
						line: { width: 0 },
						hoverinfo: 'skip'
					}
				]),
		{ type: 'scatter', mode: 'lines', x: xs, y: xs.map((x) => normalPdf(x, mu, sigma)), line: { color: colors.blue, width: 3 }, hovertemplate: 'f(%{x:.2f}) = %{y:.4f}<extra></extra>' }
	]);

	const layout = $derived({
		showlegend: false,
		xaxis: { title: { text: unit.trim() ? `x (${unit.trim()})` : 'x' }, range: xRange },
		yaxis: { title: { text: 'density' }, range: [0, Math.max(ymax, peak * 1.1)] },
		shapes: [
			{ type: 'line', x0: mu, x1: mu, y0: 0, y1: peak, line: { color: colors.red, dash: 'dash', width: 1.5 } },
			...(bands
				? []
				: [
						{ type: 'line', x0: L, x1: L, y0: 0, y1: normalPdf(L, mu, sigma), line: { color: colors.gold, width: 2 } },
						{ type: 'line', x0: H, x1: H, y0: 0, y1: normalPdf(H, mu, sigma), line: { color: colors.gold, width: 2 } }
					])
		],
		annotations: bands
			? [
					{ x: mu, y: peak * 0.45, text: '68%', showarrow: false, font: { size: 14, color: colors.ink } },
					{ x: mu + 1.5 * sigma, y: normalPdf(mu + 1.5 * sigma, mu, sigma) * 0.35, text: '13.5%', showarrow: false, font: { size: 11 } },
					{ x: mu - 1.5 * sigma, y: normalPdf(mu + 1.5 * sigma, mu, sigma) * 0.35, text: '13.5%', showarrow: false, font: { size: 11 } },
					{ x: mu + 2.5 * sigma, y: peak * 0.08, text: '2.35%', showarrow: false, font: { size: 10 } },
					{ x: mu - 2.5 * sigma, y: peak * 0.08, text: '2.35%', showarrow: false, font: { size: 10 } }
				]
			: [{ x: mu, y: peak, text: 'μ', showarrow: false, yanchor: 'bottom', font: { color: colors.red, size: 14 } }]
	});
</script>

<Plotly {data} {layout} height={330} caption={bands ? 'About 68% of the area lies within 1σ of the mean, 95% within 2σ and 99.7% within 3σ.' : 'The shaded area is the probability of landing between the two bounds.'}>
	<Slider tex label="\mu" bind:value={mu} min={muRange[0]} max={muRange[1]} {step} {unit} />
	<Slider tex label="\sigma" bind:value={sigma} min={sigmaRange[0]} max={sigmaRange[1]} {step} {unit} />
	{#if !bands}
		<Slider label="from" bind:value={lo} min={xRange[0]} max={xRange[1]} {step} {unit} />
		<Slider label="to" bind:value={hi} min={xRange[0]} max={xRange[1]} {step} {unit} />
	{/if}
	<label class="check"><input type="checkbox" bind:checked={bands} /> Show the 68–95–99.7 bands</label>
	{#if !bands}
		<div class="readout">
			<Tex math={`z_1 = \\frac{${fmt(L, 2)} - ${fmt(mu, 2)}}{${fmt(sigma, 2)}} = ${fmt(zL, 3)}`} />
			<Tex math={`z_2 = \\frac{${fmt(H, 2)} - ${fmt(mu, 2)}}{${fmt(sigma, 2)}} = ${fmt(zH, 3)}`} />
			<Tex math={`P(${fmt(L, 2)} \\le X \\le ${fmt(H, 2)}) = \\Phi(${fmt(zH, 3)}) - \\Phi(${fmt(zL, 3)}) = ${fmt(prob, 4)}`} />
		</div>
	{/if}
</Plotly>

<style>
	.check {
		display: block;
		margin: 0.3rem 0;
		font: 0.88rem var(--font-ui);
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem 1.5rem;
		font-size: 0.92rem;
		overflow-x: auto;
	}
</style>
