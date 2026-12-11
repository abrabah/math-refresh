<!--
	@component
	u-substitution as a change of picture: the area under f(g(x))·g'(x) from 0 to b (left)
	equals the area under f(u) from g(0) to g(b) (right). Different shapes, same number.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	const examples = [
		{
			label: '2x·cos(x²)',
			lhs: '2x\\cos(x^2)',
			rhs: '\\cos u',
			sub: 'u = x^2',
			g: (/** @type {number} */ x) => x * x,
			dg: (/** @type {number} */ x) => 2 * x,
			f: (/** @type {number} */ u) => Math.cos(u),
			bMax: 2.2,
			xBox: [-0.2, 2.5, 2.4, -4.5],
			uBox: [-0.3, 1.5, 5, -1.5]
		},
		{
			label: '2x·e^(−x²)',
			lhs: '2x\\,e^{-x^2}',
			rhs: 'e^{-u}',
			sub: 'u = x^2',
			g: (/** @type {number} */ x) => x * x,
			dg: (/** @type {number} */ x) => 2 * x,
			f: (/** @type {number} */ u) => Math.exp(-u),
			bMax: 2.2,
			xBox: [-0.2, 1.2, 2.4, -0.2],
			uBox: [-0.3, 1.2, 5, -0.2]
		},
		{
			label: 'sin²x·cos x',
			lhs: '\\sin^2 x\\cos x',
			rhs: 'u^2',
			sub: 'u = \\sin x',
			g: (/** @type {number} */ x) => Math.sin(x),
			dg: (/** @type {number} */ x) => Math.cos(x),
			f: (/** @type {number} */ u) => u * u,
			bMax: 3.1,
			xBox: [-0.2, 1, 3.3, -0.6],
			uBox: [-1.2, 1.2, 1.2, -0.2]
		}
	];

	let which = $state(0);
	let b = $state(1.2);

	const ex = $derived(examples[which]);
	const left = (/** @type {number} */ x) => examples[which].f(examples[which].g(x)) * examples[which].dg(x);
	const right = (/** @type {number} */ u) => examples[which].f(u);

	/** Simpson's rule. @param {(x:number)=>number} h */
	function simpson(h, lo, hi, n = 400) {
		if (lo === hi) return 0;
		const w = (hi - lo) / n;
		let s = h(lo) + h(hi);
		for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * h(lo + i * w);
		return (s * w) / 3;
	}

	const gb = $derived(ex.g(b));
	const g0 = $derived(ex.g(0));
	const leftVal = $derived(simpson((x) => ex.f(ex.g(x)) * ex.dg(x), 0, b));
	const rightVal = $derived(simpson((u) => ex.f(u), g0, gb));

	/** Shaded region under h between lo() and hi(), coloured by sign. */
	function shade(/** @type {any} */ board, /** @type {(x:number)=>number} */ h, /** @type {() => number} */ lo, /** @type {() => number} */ hi) {
		for (const [clip, color] of /** @type {const} */ ([
			[(/** @type {number} */ y) => Math.max(y, 0), colors.green],
			[(/** @type {number} */ y) => Math.min(y, 0), colors.red]
		])) {
			const c = board.create('curve', [[], []], { strokeWidth: 0, fillColor: color, fillOpacity: 0.35, highlight: false });
			c.updateDataArray = function () {
				const l = Math.min(lo(), hi());
				const r = Math.max(lo(), hi());
				const N = 160;
				this.dataX = [l];
				this.dataY = [0];
				for (let i = 0; i <= N; i++) {
					const x = l + ((r - l) * i) / N;
					this.dataX.push(x);
					this.dataY.push(clip(h(x)));
				}
				this.dataX.push(r);
				this.dataY.push(0);
			};
		}
	}

	/** @param {any} board */
	function setupLeft(board) {
		shade(board, left, () => 0, () => b);
		board.create('functiongraph', [left], { strokeColor: colors.blue, highlight: false });
	}

	/** @param {any} board */
	function setupRight(board) {
		shade(board, right, () => examples[which].g(0), () => examples[which].g(b));
		board.create('functiongraph', [right], { strokeColor: colors.purple, highlight: false });
	}
</script>

<div class="picker">
	<span>Integrand:</span>
	{#each examples as e, i (e.label)}
		<button
			class:active={which === i}
			onclick={() => {
				which = i;
				b = Math.min(b, e.bMax);
			}}>{e.label}</button
		>
	{/each}
</div>

{#key which}
	<div class="pair">
		<JSXBoard bbox={ex.xBox} height={260} setup={setupLeft} deps={[which, b]} caption="In x: area under f(g(x))·g′(x) from 0 to b" />
		<JSXBoard bbox={ex.uBox} height={260} setup={setupRight} deps={[which, b]} caption="In u: area under f(u) from g(0) to g(b)" />
	</div>
{/key}

<div class="controls">
	<Slider label="b" tex bind:value={b} min={0} max={ex.bMax} step={0.01} />
	<div class="readout">
		<Tex math={`\\int_0^{${b.toFixed(2)}} ${ex.lhs}\\,dx = ${leftVal.toFixed(4)}`} />
		<span class="muted"><Tex math={ex.sub} /></span>
		<Tex math={`\\int_{${g0.toFixed(2)}}^{${gb.toFixed(2)}} ${ex.rhs}\\,du = ${rightVal.toFixed(4)}`} />
	</div>
</div>

<style>
	.picker {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem;
		margin-top: 1.5rem;
		font: 0.9rem var(--font-ui);
	}
	.picker button {
		font: inherit;
		padding: 0.2rem 0.6rem;
		border: 1px solid var(--border);
		border-radius: 999px;
		background: var(--surface);
		cursor: pointer;
	}
	.picker button.active {
		background: var(--accent);
		border-color: var(--accent);
		color: #fff;
	}
	.pair {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
		gap: 0 0.8rem;
	}
	.pair :global(figure) {
		margin-bottom: 0;
	}
	.controls {
		margin: 0.5rem 0 1.5rem;
		font-family: var(--font-ui);
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: 0.8rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
	.muted {
		color: var(--text-muted);
	}
</style>
