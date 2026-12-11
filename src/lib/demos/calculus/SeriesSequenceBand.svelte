<!--
	@component
	Terms of a sequence plotted against n, with an epsilon band around the limit L.
	Shrink epsilon and see how far out you must go (N) before every later term stays inside the band.
-->
<script>
	import { Plotly, Slider, Tex, colors } from '#components';

	const sequences = [
		{ id: 'recip', tex: 'a_n = \\dfrac{2n+1}{n+3}', f: (/** @type {number} */ n) => (2 * n + 1) / (n + 3), L: 2, Ltex: '2' },
		{ id: 'alt', tex: 'a_n = 1 + \\dfrac{(-1)^n}{n}', f: (/** @type {number} */ n) => 1 + (-1) ** n / n, L: 1, Ltex: '1' },
		{ id: 'sinn', tex: 'a_n = \\dfrac{\\sin n}{n}', f: (/** @type {number} */ n) => Math.sin(n) / n, L: 0, Ltex: '0' },
		{ id: 'euler', tex: 'a_n = \\left(1 + \\tfrac{1}{n}\\right)^n', f: (/** @type {number} */ n) => (1 + 1 / n) ** n, L: Math.E, Ltex: 'e \\approx 2.718' },
		{ id: 'osc', tex: 'a_n = (-1)^n', f: (/** @type {number} */ n) => (-1) ** n, L: null, Ltex: '' }
	];

	const nmax = 60;
	let choice = $state('alt');
	let eps = $state(0.2);
	// candidate limit, only used for the divergent sequence
	let candidate = $state(0);

	const seq = $derived(sequences.find((s) => s.id === choice) ?? sequences[0]);
	const L = $derived(seq.L ?? candidate);
	const ns = Array.from({ length: nmax }, (_, i) => i + 1);
	const terms = $derived(ns.map((n) => seq.f(n)));
	const inside = $derived(terms.map((a) => Math.abs(a - L) < eps));

	// smallest N such that every term from N to nmax is inside the band
	const N = $derived.by(() => {
		let k = nmax;
		while (k > 0 && inside[k - 1]) k--;
		return k + 1 <= nmax - 10 ? k + 1 : null;
	});

	const data = $derived([
		{
			type: 'scatter',
			mode: 'markers',
			x: ns,
			y: terms,
			marker: { size: 7, color: inside.map((ok) => (ok ? colors.green : colors.red)) },
			name: 'a_n',
			hovertemplate: 'n = %{x}<br>a_n = %{y:.4f}<extra></extra>'
		}
	]);

	const layout = $derived({
		showlegend: false,
		xaxis: { title: { text: 'n' }, range: [0, nmax + 1], zeroline: false },
		yaxis: { title: { text: 'a_n' }, range: seq.id === 'recip' ? [0.5, 2.5] : seq.id === 'euler' ? [1.8, 2.9] : [-1.3, 1.6] },
		shapes: [
			{ type: 'rect', xref: 'paper', x0: 0, x1: 1, y0: L - eps, y1: L + eps, fillcolor: colors.green, opacity: 0.12, line: { width: 0 } },
			{ type: 'line', xref: 'paper', x0: 0, x1: 1, y0: L, y1: L, line: { color: colors.green, width: 1.5, dash: 'dash' } },
			...(N ? [{ type: 'line', yref: 'paper', x0: N - 0.5, x1: N - 0.5, y0: 0, y1: 1, line: { color: colors.purple, width: 2 } }] : [])
		]
	});
</script>

<Plotly {data} {layout} height={330} caption="Green dots are inside the band L ± ε, red dots outside. The purple line marks N: from there on, every term stays in the band.">
	<div class="row">
		<label>
			Sequence:
			<select bind:value={choice}>
				{#each sequences as s (s.id)}
					<option value={s.id}>{s.id === 'recip' ? '(2n+1)/(n+3)' : s.id === 'alt' ? '1 + (-1)^n / n' : s.id === 'sinn' ? 'sin(n) / n' : s.id === 'euler' ? '(1 + 1/n)^n' : '(-1)^n'}</option>
				{/each}
			</select>
		</label>
		<Tex math={seq.tex} />
	</div>
	<Slider label="\varepsilon" tex bind:value={eps} min={0.01} max={1.2} step={0.01} />
	{#if seq.L === null}
		<Slider label="L?" bind:value={candidate} min={-1.2} max={1.2} step={0.05} />
	{/if}
	<div class="readout">
		{#if seq.L !== null}
			<Tex math={`L = ${seq.Ltex}`} />
		{/if}
		{#if N}
			<span class="good"><Tex math={`\\lvert a_n - L\\rvert < ${eps.toFixed(2)} \\text{ for all } n \\ge N = ${N}`} /></span>
		{:else}
			<span class="bad">No N works: terms keep leaving the band.{seq.L === null ? ' Try any L — with ε below 1, none works.' : ''}</span>
		{/if}
	</div>
</Plotly>

<style>
	.row,
	.readout {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 1rem;
		margin: 0.3rem 0;
		font-size: 0.95rem;
	}
	.readout {
		justify-content: space-between;
	}
	.good {
		color: #2a9d8f;
	}
	.bad {
		color: #e05d5d;
	}
	select {
		font: inherit;
		padding: 0.15rem 0.3rem;
	}
</style>
