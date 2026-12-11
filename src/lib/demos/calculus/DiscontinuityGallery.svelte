<!--
	@component
	A gallery of discontinuities at x = 2 (removable, jump, infinite), plus a
	"fix it" mode: choose k so that the two pieces of a piecewise function meet.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let mode = $state(0);
	let k = $state(-1);

	const modes = [
		{
			name: 'removable',
			left: (/** @type {number} */ x) => x + 2,
			right: (/** @type {number} */ x) => x + 2,
			value: () => null,
			tex: () => 'f(x) = \\dfrac{x^2 - 4}{x - 2}',
			note: () =>
				'Both sides approach 4, but f(2) is undefined: a hole. Defining f(2) = 4 repairs it.'
		},
		{
			name: 'jump',
			left: (/** @type {number} */ x) => 0.5 * x,
			right: (/** @type {number} */ x) => 0.5 * x + 2,
			value: () => 3,
			tex: () => 'f(x) = \\begin{cases} x/2 & x < 2 \\\\ x/2 + 2 & x \\ge 2 \\end{cases}',
			note: () => 'Left limit 1, right limit 3. No choice of f(2) can repair a jump.'
		},
		{
			name: 'infinite',
			left: (/** @type {number} */ x) => 1 / (x - 2) ** 2,
			right: (/** @type {number} */ x) => 1 / (x - 2) ** 2,
			value: () => null,
			tex: () => 'f(x) = \\dfrac{1}{(x - 2)^2}',
			note: () => 'f(x) grows without bound near 2: a vertical asymptote.'
		},
		{
			name: 'fix it',
			left: (/** @type {number} */ x) => x + k,
			right: (/** @type {number} */ x) => x * x - 1,
			value: () => 3,
			tex: () => `f(x) = \\begin{cases} x + k & x < 2 \\\\ x^2 - 1 & x \\ge 2 \\end{cases}`,
			note: () =>
				Math.abs(2 + k - 3) < 1e-6
					? 'Continuous at 2: the left limit 2 + k equals f(2) = 3.'
					: `Left limit 2 + k = ${(2 + k).toFixed(1)}, but f(2) = 3. Adjust k.`
		}
	];

	const cur = $derived(modes[mode]);

	/** @param {any} board */
	function setup(board) {
		const m = () => modes[mode];
		board.create('functiongraph', [(/** @type {number} */ x) => m().left(x), -10, 2 - 1e-7], {
			strokeColor: colors.blue,
			highlight: false
		});
		board.create('functiongraph', [(/** @type {number} */ x) => m().right(x), 2 + 1e-7, 10], {
			strokeColor: colors.blue,
			highlight: false
		});
		const open = {
			name: '',
			fixed: true,
			size: 4,
			fillColor: '#fff',
			strokeColor: colors.blue,
			highlight: false
		};
		const leftEnd = board.create('point', [2, () => m().left(2)], open);
		const rightEnd = board.create('point', [2, () => m().right(2)], open);
		const dot = board.create('point', [2, () => m().value() ?? 0], {
			name: '',
			fixed: true,
			size: 4,
			color: colors.blue
		});
		const refresh = () => {
			const c = m();
			const v = c.value();
			const l = c.left(2);
			const r = c.right(2);
			leftEnd.setAttribute({
				visible: Number.isFinite(l) && (v === null || Math.abs(l - v) > 1e-6)
			});
			rightEnd.setAttribute({
				visible: Number.isFinite(r) && (v === null || Math.abs(r - v) > 1e-6)
			});
			dot.setAttribute({ visible: v !== null });
		};
		refresh();
		return refresh;
	}
</script>

<JSXBoard
	bbox={[-1.5, 6.5, 4.5, -1.5]}
	height={320}
	{setup}
	deps={[mode, k]}
	caption="Filled dot: the value f(2). Open circle: a point missing from the graph."
>
	<div class="choices">
		{#each modes as md, i (i)}
			<button class:active={mode === i} onclick={() => (mode = i)}>{md.name}</button>
		{/each}
	</div>
	<div class="formula"><Tex math={cur.tex()} /></div>
	{#if mode === 3}
		<Slider label="k" tex bind:value={k} min={-2} max={3} step={0.1} digits={1} />
	{/if}
	<p class="note">{cur.note()}</p>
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
	.note {
		margin: 0.4rem 0 0;
		font-size: 0.92rem;
	}
</style>
