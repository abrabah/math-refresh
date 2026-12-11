<!--
	@component
	A rotatable 3D surface z = f(x, y), with optional parameter sliders.

	<Surface3D fn="x^2 - y^2" />
	<Surface3D fn="a*sin(x)*cos(y)" params={{ a: { min: 0, max: 2, value: 1 } }} x={[-3, 3]} y={[-3, 3]} />
-->
<script>
	import { untrack } from 'svelte';
	import Plotly from './Plotly.svelte';
	import Slider from './Slider.svelte';
	import { math, normalise } from '#lib/utils/answers.js';

	let { fn, params = {}, x = [-2, 2], y = [-2, 2], n = 41, height = 420, caption = undefined, colorscale = 'Viridis' } = $props();

	// sliders start at each parameter's initial value
	const values = $state(Object.fromEntries(Object.entries(untrack(() => params)).map(([k, p]) => [k, p.value ?? p.min ?? 0])));
	const compiled = $derived(math.compile(normalise(fn)));

	const grid = (/** @type {number[]} */ [a, b]) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));

	const data = $derived.by(() => {
		const xs = grid(x);
		const ys = grid(y);
		const z = ys.map((yy) =>
			xs.map((xx) => {
				try {
					const v = compiled.evaluate({ ...values, x: xx, y: yy });
					return typeof v === 'number' && Number.isFinite(v) ? v : null;
				} catch {
					return null;
				}
			})
		);
		return [{ type: 'surface', x: xs, y: ys, z, colorscale, showscale: false, opacity: 0.95 }];
	});

	const layout = { margin: { l: 0, r: 0, t: 0, b: 0 }, scene: { aspectmode: 'cube', camera: { eye: { x: 1.6, y: -1.6, z: 1.1 } } } };
</script>

<Plotly {data} {layout} {height} {caption}>
	{#each Object.entries(params) as [name, p] (name)}
		<Slider label={p.label ?? name} tex={p.tex ?? true} min={p.min ?? -5} max={p.max ?? 5} step={p.step ?? 0.1} bind:value={values[name]} />
	{/each}
</Plotly>
