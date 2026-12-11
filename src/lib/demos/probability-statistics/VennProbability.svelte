<!--
	@component
	A Venn diagram for two events. Set P(A), P(B) and P(A ∩ B) with sliders,
	pick a region to shade, and read off its probability. Shows why the
	addition rule subtracts the overlap.
-->
<script>
	import { Slider, Tex, colors } from '#components';
	import { fmt } from './describe-prob-math.js';

	const uid = $props.id();

	let pA = $state(0.5);
	let pB = $state(0.4);
	let pABraw = $state(0.15);

	// keep the overlap consistent: max(0, pA + pB - 1) ≤ P(A∩B) ≤ min(pA, pB)
	const lo = $derived(Math.max(0, pA + pB - 1));
	const hi = $derived(Math.min(pA, pB));
	const pAB = $derived(Math.min(hi, Math.max(lo, pABraw)));
	const onlyA = $derived(pA - pAB);
	const onlyB = $derived(pB - pAB);
	const union = $derived(pA + pB - pAB);
	const neither = $derived(1 - union);

	const regions = {
		union: { label: 'A ∪ B', tex: 'A \\cup B' },
		inter: { label: 'A ∩ B', tex: 'A \\cap B' },
		onlyA: { label: 'A but not B', tex: 'A \\cap B^c' },
		compA: { label: 'not A', tex: 'A^c' },
		neither: { label: 'neither', tex: '(A \\cup B)^c' }
	};
	/** @type {keyof typeof regions} */
	let shade = $state('union');

	const formula = $derived.by(() => {
		const f = (/** @type {number} */ x) => fmt(x, 3);
		switch (shade) {
			case 'union':
				return `P(A \\cup B) = P(A) + P(B) - P(A \\cap B) = ${f(pA)} + ${f(pB)} - ${f(pAB)} = ${f(union)}`;
			case 'inter':
				return `P(A \\cap B) = ${f(pAB)}`;
			case 'onlyA':
				return `P(A \\cap B^c) = P(A) - P(A \\cap B) = ${f(pA)} - ${f(pAB)} = ${f(onlyA)}`;
			case 'compA':
				return `P(A^c) = 1 - P(A) = 1 - ${f(pA)} = ${f(1 - pA)}`;
			default:
				return `P\\big((A \\cup B)^c\\big) = 1 - P(A \\cup B) = 1 - ${f(union)} = ${f(neither)}`;
		}
	});

	// geometry (circles are not drawn to scale; the numbers are what matter)
	const A = { x: 215, y: 150, r: 105 };
	const B = { x: 345, y: 150, r: 105 };
	const shadeColor = colors.gold;
</script>

<figure class="demo">
	<svg viewBox="0 0 560 300" role="img" aria-label="Venn diagram of events A and B">
		<defs>
			<mask id="{uid}-union"><rect width="560" height="300" fill="black" /><circle cx={A.x} cy={A.y} r={A.r} fill="white" /><circle cx={B.x} cy={B.y} r={B.r} fill="white" /></mask>
			<mask id="{uid}-onlyA"><rect width="560" height="300" fill="black" /><circle cx={A.x} cy={A.y} r={A.r} fill="white" /><circle cx={B.x} cy={B.y} r={B.r} fill="black" /></mask>
			<mask id="{uid}-compA"><rect x="10" y="10" width="540" height="280" fill="white" /><circle cx={A.x} cy={A.y} r={A.r} fill="black" /></mask>
			<mask id="{uid}-neither"><rect x="10" y="10" width="540" height="280" fill="white" /><circle cx={A.x} cy={A.y} r={A.r} fill="black" /><circle cx={B.x} cy={B.y} r={B.r} fill="black" /></mask>
			<clipPath id="{uid}-clipB"><circle cx={B.x} cy={B.y} r={B.r} /></clipPath>
		</defs>

		<rect x="10" y="10" width="540" height="280" rx="8" fill="white" stroke={colors.ink} stroke-width="1.5" />

		{#if shade === 'inter'}
			<circle cx={A.x} cy={A.y} r={A.r} fill={shadeColor} opacity="0.55" clip-path="url(#{uid}-clipB)" />
		{:else}
			<rect x="10" y="10" width="540" height="280" fill={shadeColor} opacity="0.55" mask="url(#{uid}-{shade})" />
		{/if}

		<circle cx={A.x} cy={A.y} r={A.r} fill={colors.blue} fill-opacity="0.08" stroke={colors.blue} stroke-width="2.5" />
		<circle cx={B.x} cy={B.y} r={B.r} fill={colors.red} fill-opacity="0.08" stroke={colors.red} stroke-width="2.5" />

		<text x="30" y="38" class="label">S</text>
		<text x={A.x - 70} y={A.y - 80} class="label" fill={colors.blue}>A</text>
		<text x={B.x + 60} y={B.y - 80} class="label" fill={colors.red}>B</text>

		<text x={A.x - 55} y={A.y + 6} class="num">{fmt(onlyA, 3)}</text>
		<text x={(A.x + B.x) / 2} y={A.y + 6} class="num">{fmt(pAB, 3)}</text>
		<text x={B.x + 55} y={B.y + 6} class="num">{fmt(onlyB, 3)}</text>
		<text x="505" y="275" class="num">{fmt(neither, 3)}</text>
	</svg>

	<div class="controls">
		<Slider tex label="P(A)" bind:value={pA} min={0} max={1} step={0.01} />
		<Slider tex label="P(B)" bind:value={pB} min={0} max={1} step={0.01} />
		<Slider tex label="P(A \cap B)" bind:value={pABraw} min={0} max={1} step={0.01} />
		<p class="note">
			The overlap must lie between <Tex math={fmt(lo, 2)} /> and <Tex math={fmt(hi, 2)} />; it is clamped to that range (using <Tex
				math={`P(A \\cap B) = ${fmt(pAB, 2)}`}
			/>).
		</p>
		<div class="buttons" role="radiogroup" aria-label="Region to shade">
			{#each Object.entries(regions) as [key, r] (key)}
				<button class:active={shade === key} role="radio" aria-checked={shade === key} onclick={() => (shade = /** @type {any} */ (key))}><Tex math={r.tex} /></button>
			{/each}
		</div>
		<div class="formula"><Tex math={formula} /></div>
	</div>
	<figcaption>Numbers in each region are probabilities; the four regions always add up to 1. (Circle sizes are not to scale.)</figcaption>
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
		max-width: 560px;
		display: block;
		margin: 0 auto;
	}
	.label {
		font: italic 600 22px var(--font-ui);
	}
	.num {
		font: 600 16px var(--font-mono);
		text-anchor: middle;
		fill: #2b3445;
	}
	.controls {
		padding: 0.4rem;
		font-family: var(--font-ui);
	}
	.note {
		font-size: 0.8rem;
		color: var(--text-muted);
		margin: 0.2rem 0 0.5rem;
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-bottom: 0.5rem;
	}
	button {
		font: 0.85rem var(--font-ui);
		padding: 0.25rem 0.6rem;
		border: 1px solid var(--border);
		border-radius: 6px;
		background: var(--surface);
		cursor: pointer;
	}
	button.active {
		border-color: #d4a017;
		background: rgba(212, 160, 23, 0.15);
	}
	.formula {
		overflow-x: auto;
	}
	figcaption {
		margin-top: 0.4rem;
		font: 0.85rem var(--font-ui);
		color: var(--text-muted);
		text-align: center;
	}
</style>
