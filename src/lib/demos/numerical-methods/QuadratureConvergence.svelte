<!--
	@component
	Error vs. number of function evaluations for the trapezoid rule, Simpson's rule and
	Gauss–Legendre quadrature, on a log-log scale.
-->
<script>
	import { Plotly, colors } from '#components';
	import { trapezoidRule, simpsonRule, gaussRule } from './quad.js';
	import { quadFunctions } from './quadFunctions.js';

	let fi = $state(0);

	const data = $derived.by(() => {
		const { f, a, b, exact } = quadFunctions[fi];
		const clean = (/** @type {number} */ e) => (Math.abs(e) > 0 ? Math.abs(e) : null);
		const trapN = [1, 2, 4, 8, 16, 32, 64, 128, 256, 512];
		const simpN = [2, 4, 8, 16, 32, 64, 128, 256, 512];
		const gaussN = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24, 32];
		return [
			{ x: trapN.map((n) => n + 1), y: trapN.map((n) => clean(trapezoidRule(f, a, b, n) - exact)), name: 'trapezoid', mode: 'lines+markers', line: { color: colors.orange } },
			{ x: simpN.map((n) => n + 1), y: simpN.map((n) => clean(simpsonRule(f, a, b, n) - exact)), name: 'Simpson', mode: 'lines+markers', line: { color: colors.blue } },
			{ x: gaussN, y: gaussN.map((n) => clean(gaussRule(f, a, b, n) - exact)), name: 'Gauss–Legendre', mode: 'lines+markers', line: { color: colors.green } }
		];
	});

	const layout = {
		xaxis: { type: 'log', title: { text: 'number of function evaluations' } },
		yaxis: { type: 'log', title: { text: 'absolute error' }, exponentformat: 'power', range: [-17, 0] },
		legend: { x: 0.99, xanchor: 'right', y: 0.99, bgcolor: 'rgba(255,255,255,0.85)' }
	};
</script>

<Plotly {data} {layout} height={360} caption="Straight lines on a log-log plot mean algebraic convergence (slope −2 for trapezoid, −4 for Simpson). Gauss–Legendre curves downward: for smooth integrands it converges faster than any power of n.">
	<div class="row">
		{#each quadFunctions as q, i}
			<button class:active={fi === i} onclick={() => (fi = i)}>{q.label}</button>
		{/each}
	</div>
</Plotly>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		font-size: 0.9rem;
	}
	button {
		font: inherit;
		font-size: 0.85rem;
		padding: 0.15rem 0.55rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
		cursor: pointer;
	}
	button.active {
		background: var(--accent);
		border-color: var(--accent);
		color: #fff;
	}
</style>
