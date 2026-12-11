<!--
	@component
	One-sided limits on piecewise functions. A green point approaches x = 1 from the
	left and a red point from the right; the readout reports what each side approaches
	and whether the two-sided limit exists.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	/** Each example: left piece, right piece, value at 1 (or null), and the verdicts. */
	const examples = [
		{
			name: 'jump',
			left: (/** @type {number} */ x) => x + 1,
			right: (/** @type {number} */ x) => 4 - x,
			value: 3,
			tex: 'f(x) = \\begin{cases} x + 1 & x < 1 \\\\ 4 - x & x \\ge 1 \\end{cases}',
			verdict:
				'\\lim_{x\\to 1^-} f = 2,\\quad \\lim_{x\\to 1^+} f = 3,\\quad \\lim_{x\\to 1} f \\text{ does not exist}',
			bbox: [-1.5, 5, 3.5, -1]
		},
		{
			name: 'moved point',
			left: (/** @type {number} */ x) => x * x,
			right: (/** @type {number} */ x) => x * x,
			value: 3,
			tex: 'f(x) = \\begin{cases} x^2 & x \\ne 1 \\\\ 3 & x = 1 \\end{cases}',
			verdict:
				'\\lim_{x\\to 1^-} f = \\lim_{x\\to 1^+} f = 1,\\ \\text{so } \\lim_{x\\to 1} f = 1 \\ne f(1) = 3',
			bbox: [-1.5, 5, 3.5, -1]
		},
		{
			name: 'blow-up',
			left: (/** @type {number} */ x) => 1 / (x - 1),
			right: (/** @type {number} */ x) => 1 / (x - 1),
			value: null,
			tex: 'f(x) = \\dfrac{1}{x - 1}',
			verdict:
				'\\lim_{x\\to 1^-} f = -\\infty,\\quad \\lim_{x\\to 1^+} f = +\\infty,\\quad \\lim_{x\\to 1} f \\text{ does not exist}',
			bbox: [-2, 8, 4, -8]
		}
	];

	let which = $state(0);
	let k = $state(0);
	const d = $derived(10 ** -k);
	const ex = $derived(examples[which]);
	const fmt = (/** @type {number} */ y) => (Math.abs(y) > 1e6 ? y.toExponential(2) : y.toFixed(5));

	/** @param {any} board */
	function setup(board) {
		const e = () => examples[which];
		board.create('functiongraph', [(/** @type {number} */ x) => e().left(x), -10, 1 - 1e-9], {
			strokeColor: colors.blue,
			highlight: false
		});
		board.create('functiongraph', [(/** @type {number} */ x) => e().right(x), 1 + 1e-9, 10], {
			strokeColor: colors.blue,
			highlight: false
		});
		// open circles at the ends of the pieces, and the actual value at x = 1
		const open = {
			name: '',
			fixed: true,
			size: 4,
			fillColor: '#fff',
			strokeColor: colors.blue,
			highlight: false
		};
		const leftEnd = board.create('point', [1, () => e().left(1)], open);
		const rightEnd = board.create('point', [1, () => e().right(1)], open);
		const valueDot = board.create('point', [1, () => e().value ?? 0], {
			name: '',
			fixed: true,
			size: 4,
			color: colors.blue
		});
		board.create('point', [() => 1 - d, () => e().left(1 - d)], {
			name: '',
			fixed: true,
			size: 4,
			color: colors.green
		});
		board.create('point', [() => 1 + d, () => e().right(1 + d)], {
			name: '',
			fixed: true,
			size: 4,
			color: colors.red
		});
		board.create(
			'line',
			[
				[1, 0],
				[1, 1]
			],
			{ strokeColor: colors.gray, dash: 2, strokeWidth: 1, fixed: true, highlight: false }
		);
		const refresh = () => {
			const ex = e();
			leftEnd.setAttribute({ visible: Number.isFinite(ex.left(1)) && ex.left(1) !== ex.value });
			rightEnd.setAttribute({ visible: Number.isFinite(ex.right(1)) && ex.right(1) !== ex.value });
			valueDot.setAttribute({ visible: ex.value !== null });
			board.setBoundingBox(ex.bbox, false);
		};
		refresh();
		return refresh;
	}
</script>

<JSXBoard
	bbox={examples[0].bbox}
	height={330}
	{setup}
	deps={[which, k]}
	caption="Filled dot: the value f(1). Open circle: a point that is missing from the graph."
>
	<div class="choices">
		{#each examples as e, i (i)}
			<button class:active={which === i} onclick={() => (which = i)}>{e.name}</button>
		{/each}
	</div>
	<div class="formula"><Tex math={ex.tex} /></div>
	<Slider label="k" tex bind:value={k} min={0} max={4} step={0.1} digits={1} />
	<div class="readout">
		<Tex math={`d = 10^{-${k.toFixed(1)}}`} />
		<span class="left"><Tex math={`f(1 - d) = ${fmt(ex.left(1 - d))}`} /></span>
		<span class="right"><Tex math={`f(1 + d) = ${fmt(ex.right(1 + d))}`} /></span>
	</div>
	{#if k > 2.5}
		<div class="verdict"><Tex math={ex.verdict} /></div>
	{:else}
		<div class="verdict muted">Push k past 2.5 to see the verdict.</div>
	{/if}
</JSXBoard>

<style>
	.choices {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-bottom: 0.4rem;
	}
	.choices button {
		padding: 0.25rem 0.7rem;
		border: 1px solid var(--border);
		border-radius: 8px;
		background: var(--surface);
		cursor: pointer;
		font: inherit;
		font-size: 0.9rem;
	}
	.choices button.active {
		border-color: var(--accent);
		background: var(--accent-soft);
	}
	.formula {
		margin: 0.3rem 0;
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.8rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
	.verdict {
		margin-top: 0.5rem;
		font-size: 0.95rem;
	}
	.muted {
		color: var(--text-muted);
	}
	.left {
		color: #2a9d8f;
	}
	.right {
		color: #e05d5d;
	}
</style>
