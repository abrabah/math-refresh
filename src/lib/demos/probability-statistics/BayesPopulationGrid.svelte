<!--
	@component
	A population of 1000 people tested for a disease. Set the prevalence, the
	sensitivity and the specificity; the grid shows true/false positives and
	negatives, and the readout gives P(disease | positive test).
-->
<script>
	import { untrack } from 'svelte';
	import { Slider, Tex, colors } from '#components';
	import { fmt } from './describe-prob-math.js';

	let { prevalence = 1, sensitivity = 99, specificity = 99 } = $props();
	let prev = $state(untrack(() => prevalence));
	let sens = $state(untrack(() => sensitivity));
	let spec = $state(untrack(() => specificity));
	let onlyPositive = $state(false);

	const N = 1000;
	const COLS = 50;
	const CELL = 12;

	const sick = $derived(Math.round((N * prev) / 100));
	const tp = $derived(Math.round((sick * sens) / 100));
	const fn = $derived(sick - tp);
	const fp = $derived(Math.round(((N - sick) * (100 - spec)) / 100));
	const tn = $derived(N - sick - fp);

	// exact Bayes (not rounded to whole people)
	const p = $derived(prev / 100);
	const se = $derived(sens / 100);
	const sp = $derived(spec / 100);
	const ppv = $derived((p * se) / (p * se + (1 - p) * (1 - sp)));
	const npv = $derived(((1 - p) * sp) / ((1 - p) * sp + p * (1 - se)));

	const kinds = {
		tp: { color: colors.red, label: 'sick, test positive (true positive)' },
		fn: { color: colors.orange, label: 'sick, test negative (false negative)' },
		fp: { color: colors.purple, label: 'healthy, test positive (false positive)' },
		tn: { color: '#d5dae3', label: 'healthy, test negative (true negative)' }
	};
	/** @type {(keyof typeof kinds)[]} */
	const cells = $derived([...Array(tp).fill('tp'), ...Array(fn).fill('fn'), ...Array(fp).fill('fp'), ...Array(tn).fill('tn')]);
	const counts = $derived({ tp, fn, fp, tn });
</script>

<figure class="demo">
	<svg viewBox="0 0 {COLS * CELL} {(N / COLS) * CELL}" role="img" aria-label="Grid of 1000 people coloured by disease and test result">
		{#each cells as kind, i (i)}
			<rect
				x={(i % COLS) * CELL + 1}
				y={Math.floor(i / COLS) * CELL + 1}
				width={CELL - 2}
				height={CELL - 2}
				rx="2.5"
				fill={kinds[kind].color}
				opacity={onlyPositive && (kind === 'fn' || kind === 'tn') ? 0.12 : 1}
			/>
		{/each}
	</svg>

	<ul class="legend">
		{#each Object.entries(kinds) as [key, k] (key)}
			<li><span class="swatch" style:background={k.color}></span>{k.label}: <strong>{counts[/** @type {keyof typeof counts} */ (key)]}</strong></li>
		{/each}
	</ul>

	<div class="controls">
		<Slider label="prevalence" bind:value={prev} min={0.1} max={30} step={0.1} unit="%" digits={1} />
		<Slider label="sensitivity" bind:value={sens} min={50} max={100} step={0.5} unit="%" digits={1} />
		<Slider label="specificity" bind:value={spec} min={50} max={100} step={0.5} unit="%" digits={1} />
		<label class="check"><input type="checkbox" bind:checked={onlyPositive} /> Highlight only the people who test positive</label>
	</div>

	<div class="readout">
		<Tex display math={`P(\\text{sick} \\mid +) = \\frac{${tp}}{${tp} + ${fp}} \\approx ${fmt(tp / Math.max(1, tp + fp), 3)} \\qquad \\text{(exact: } ${fmt(ppv, 4)}\\text{)}`} />
		<Tex display math={`P(\\text{healthy} \\mid -) = ${fmt(npv, 5)}`} />
	</div>
	<figcaption>Each square is one person. People are rounded to whole numbers in the grid; the exact value uses Bayes' theorem.</figcaption>
</figure>

<style>
	.demo {
		margin: 1.5rem 0;
		padding: 0.6rem;
		background: var(--surface);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		box-shadow: var(--shadow-sm);
	}
	svg {
		width: 100%;
		height: auto;
		display: block;
	}
	.legend {
		list-style: none;
		padding: 0;
		margin: 0.5rem 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr));
		gap: 0.2rem 1rem;
		font: 0.85rem var(--font-ui);
	}
	.swatch {
		display: inline-block;
		width: 0.8rem;
		height: 0.8rem;
		border-radius: 2px;
		margin-right: 0.4rem;
		vertical-align: -0.1rem;
	}
	.controls {
		font-family: var(--font-ui);
	}
	.check {
		display: block;
		margin-top: 0.3rem;
		font-size: 0.88rem;
	}
	.readout {
		font-size: 0.95rem;
	}
	figcaption {
		margin-top: 0.4rem;
		font: 0.85rem var(--font-ui);
		color: var(--text-muted);
		text-align: center;
	}
</style>
