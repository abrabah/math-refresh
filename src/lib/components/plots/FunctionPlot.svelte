<!--
	@component
	Plots one or more functions y = f(x), optionally with parameter sliders.
	Expressions use math.js syntax (same as answers): "a*sin(b*x)", "x^2 - 1", "e^(-x)".

	<FunctionPlot fns={['x^2', 'sin(x)']} />

	<FunctionPlot
		fns={[{ fn: 'a*x^2 + b', label: 'f' }]}
		params={{ a: { min: -2, max: 2, value: 1 }, b: { min: -3, max: 3, value: 0 } }}
		bbox={[-4, 6, 4, -4]}
	/>

	fns: strings, or objects { fn, color, label, dash, domain: [xmin, xmax] }
	points: optional fixed points [{ x, y, label }]  (x/y may use params, e.g. "a")
-->
<script>
	import { untrack } from 'svelte';
	import JSXBoard from './JSXBoard.svelte';
	import Slider from './Slider.svelte';
	import { math, normalise } from '#lib/utils/answers.js';
	import { series } from './palette.js';

	let { fns = [], params = {}, points = [], bbox = [-5, 5, 5, -5], height = 340, caption = undefined, grid = true, legend = true } = $props();

	// Current parameter values, e.g. { a: 1, b: 0 }
	// sliders start at each parameter's initial value
	const values = $state(Object.fromEntries(Object.entries(untrack(() => params)).map(([k, p]) => [k, p.value ?? p.min ?? 0])));

	const curves = $derived(
		fns.map((/** @type {any} */ f, /** @type {number} */ i) => {
			const spec = typeof f === 'string' ? { fn: f } : f;
			return { ...spec, color: spec.color ?? series[i % series.length], compiled: math.compile(normalise(spec.fn)) };
		})
	);

	/** @param {any} compiled @param {Record<string, number>} scope */
	const evaluate = (compiled, scope) => {
		try {
			const y = compiled.evaluate({ ...values, ...scope });
			return typeof y === 'number' ? y : NaN;
		} catch {
			return NaN;
		}
	};

	/** @param {any} board */
	function setup(board) {
		for (const c of curves) {
			board.create('functiongraph', [(/** @type {number} */ x) => evaluate(c.compiled, { x }), ...(c.domain ?? [])], {
				strokeColor: c.color,
				dash: c.dash ? 2 : 0,
				highlight: false
			});
		}
		for (const p of points) {
			const coord = (/** @type {number|string} */ v) => (typeof v === 'number' ? () => v : () => evaluate(math.compile(normalise(v)), {}));
			board.create('point', [coord(p.x), coord(p.y)], { name: p.label ?? '', fixed: true, color: p.color });
		}
	}
</script>

<JSXBoard {bbox} {height} {grid} {caption} {setup} deps={values}>
	{#if legend && curves.some((c) => c.label)}
		<div class="legend">
			{#each curves.filter((c) => c.label) as c (c.label)}
				<span><i style:background={c.color}></i>{c.label}</span>
			{/each}
		</div>
	{/if}
	{#each Object.entries(params) as [name, p] (name)}
		<Slider label={p.label ?? name} tex={p.tex ?? true} min={p.min ?? -5} max={p.max ?? 5} step={p.step ?? 0.1} bind:value={values[name]} />
	{/each}
</JSXBoard>

<style>
	.legend {
		display: flex;
		gap: 1rem;
		font-size: 0.85rem;
		margin-bottom: 0.3rem;
	}
	.legend i {
		display: inline-block;
		width: 1rem;
		height: 3px;
		margin-right: 0.35rem;
		vertical-align: middle;
		border-radius: 2px;
	}
</style>
