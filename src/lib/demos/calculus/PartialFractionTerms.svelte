<!--
	@component
	Partial-fraction decomposition visualiser: a rational function (thick grey) and its simple
	terms (coloured, dashed). Move the probe x to see that the terms add up to the original.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	/** @typedef {{ tex: string, f: (x: number) => number }} Term */
	/** @type {{ name: string, tex: string, f: (x: number) => number, terms: Term[] }[]} */
	const presets = [
		{
			name: 'Distinct linear',
			tex: '\\frac{5x-1}{x^2-1}',
			f: (x) => (5 * x - 1) / (x * x - 1),
			terms: [
				{ tex: '\\frac{2}{x-1}', f: (x) => 2 / (x - 1) },
				{ tex: '\\frac{3}{x+1}', f: (x) => 3 / (x + 1) }
			]
		},
		{
			name: 'Repeated linear',
			tex: '\\frac{3x+5}{(x+1)^2}',
			f: (x) => (3 * x + 5) / (x + 1) ** 2,
			terms: [
				{ tex: '\\frac{3}{x+1}', f: (x) => 3 / (x + 1) },
				{ tex: '\\frac{2}{(x+1)^2}', f: (x) => 2 / (x + 1) ** 2 }
			]
		},
		{
			name: 'Irreducible quadratic',
			tex: '\\frac{1}{x(x^2+1)}',
			f: (x) => 1 / (x * (x * x + 1)),
			terms: [
				{ tex: '\\frac{1}{x}', f: (x) => 1 / x },
				{ tex: '\\frac{-x}{x^2+1}', f: (x) => -x / (x * x + 1) }
			]
		},
		{
			name: 'Improper (divide first)',
			tex: '\\frac{x^2+1}{x-1}',
			f: (x) => (x * x + 1) / (x - 1),
			terms: [
				{ tex: 'x+1', f: (x) => x + 1 },
				{ tex: '\\frac{2}{x-1}', f: (x) => 2 / (x - 1) }
			]
		}
	];

	let choice = $state(0);
	let x0 = $state(2);
	const p = $derived(presets[choice]);
	const termColors = [colors.blue, colors.green, colors.purple];

	const values = $derived(p.terms.map((t) => t.f(x0)));
	const total = $derived(values.reduce((s, v) => s + v, 0));
	const fmt = (/** @type {number} */ v) => (Number.isFinite(v) && Math.abs(v) < 1e6 ? v.toFixed(3) : '\\text{undefined}');

	/** @param {any} board */
	function setup(board) {
		board.create('functiongraph', [(/** @type {number} */ x) => p.f(x)], { strokeColor: colors.gray, strokeWidth: 6, strokeOpacity: 0.45, highlight: false });
		for (let i = 0; i < 3; i++) {
			board.create('functiongraph', [(/** @type {number} */ x) => (p.terms[i] ? p.terms[i].f(x) : NaN)], {
				strokeColor: termColors[i],
				strokeWidth: 2,
				dash: 2,
				highlight: false
			});
		}
		// probe line and points
		board.create('line', [() => [x0, 0], () => [x0, 1]], { strokeColor: colors.red, strokeWidth: 1, dash: 1, highlight: false, fixed: true });
		board.create('point', [() => x0, () => p.f(x0)], { name: '', fixed: true, size: 4, color: colors.red });
	}
</script>

<JSXBoard bbox={[-4, 8, 4, -8]} height={360} {setup} deps={[choice, x0]} caption="Thick grey: the original rational function. Dashed: its partial fractions. At every x the dashed values add up to the grey one.">
	<div class="buttons">
		{#each presets as pr, i (pr.name)}
			<button class:active={i === choice} onclick={() => (choice = i)}>{pr.name}</button>
		{/each}
	</div>
	<div class="eq">
		<Tex math={`${p.tex} = ${p.terms.map((t, i) => `\\textcolor{${termColors[i]}}{${t.tex}}`).join(' + ')}`} display />
	</div>
	<Slider label="x" tex bind:value={x0} min={-3.9} max={3.9} step={0.01} />
	<div class="readout">
		<Tex math={`${values.map((v, i) => `\\textcolor{${termColors[i]}}{${fmt(v)}}`).join(' + ')} = ${fmt(total)} \\qquad f(${x0.toFixed(2)}) = ${fmt(p.f(x0))}`} />
	</div>
</JSXBoard>

<style>
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-bottom: 0.3rem;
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
		margin-top: 0.3rem;
		font-size: 0.95rem;
		overflow-x: auto;
	}
</style>
