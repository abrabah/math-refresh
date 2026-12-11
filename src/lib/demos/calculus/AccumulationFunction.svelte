<!--
	@component
	The accumulation function A(x) = ∫_a^x f(t) dt, traced live.
	Top: f with the area from a to x shaded (green above the axis, red below).
	Bottom: the graph of A drawn up to x, with its tangent line, whose slope is f(x).
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	const choices = [
		{ label: '1 + sin(2t)', tex: '1 + \\sin 2t', f: (/** @type {number} */ t) => 1 + Math.sin(2 * t) },
		{ label: 't − 2', tex: 't - 2', f: (/** @type {number} */ t) => t - 2 },
		{ label: 'cos t', tex: '\\cos t', f: (/** @type {number} */ t) => Math.cos(t) },
		{ label: '(t−1)(t−3)', tex: '(t-1)(t-3)', f: (/** @type {number} */ t) => (t - 1) * (t - 3) }
	];
	const a = 0;

	let which = $state(0);
	let x = $state(2);

	const f = (/** @type {number} */ t) => choices[which].f(t);

	/** A(s) = ∫_a^s f by Simpson's rule. @param {number} s */
	function A(s) {
		if (s === a) return 0;
		const n = 120;
		const h = (s - a) / n;
		let sum = f(a) + f(s);
		for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * f(a + i * h);
		return (sum * h) / 3;
	}

	const Ax = $derived.by(() => {
		which; // recompute when the function changes
		return A(x);
	});
	const fx = $derived(choices[which].f(x));

	/** @param {any} board */
	function setupTop(board) {
		const region = (/** @type {(y:number)=>number} */ clip, /** @type {string} */ color) => {
			const c = board.create('curve', [[], []], { strokeWidth: 0, fillColor: color, fillOpacity: 0.35, highlight: false });
			c.updateDataArray = function () {
				const N = 150;
				this.dataX = [a];
				this.dataY = [0];
				for (let i = 0; i <= N; i++) {
					const t = a + ((x - a) * i) / N;
					this.dataX.push(t);
					this.dataY.push(clip(f(t)));
				}
				this.dataX.push(x);
				this.dataY.push(0);
			};
		};
		region((y) => Math.max(y, 0), colors.green);
		region((y) => Math.min(y, 0), colors.red);
		board.create('functiongraph', [f], { strokeColor: colors.blue, highlight: false });
		board.create('segment', [() => [x, 0], () => [x, f(x)]], { strokeColor: colors.ink, dash: 2, strokeWidth: 1.5 });
		board.create('point', [() => x, () => f(x)], { name: 'f(x)', fixed: true, size: 3, color: colors.blue });
	}

	/** @param {any} board */
	function setupBottom(board) {
		board.create('functiongraph', [A, a, 5], { strokeColor: colors.red, strokeOpacity: 0.2, strokeWidth: 1.5, dash: 2, highlight: false });
		board.create('functiongraph', [A, a, () => x], { strokeColor: colors.red, highlight: false });
		const P = board.create('point', [() => x, () => A(x)], { name: 'A(x)', fixed: true, size: 4, color: colors.red });
		board.create('line', [P, () => [x + 1, A(x) + f(x)]], { strokeColor: colors.purple, strokeWidth: 1.5, dash: 1, highlight: false });
	}
</script>

<div class="picker">
	<span>f(t) =</span>
	{#each choices as c, i (c.label)}
		<button class:active={which === i} onclick={() => (which = i)}>{c.label}</button>
	{/each}
</div>

<JSXBoard bbox={[-0.4, 4, 5.2, -2.2]} height={230} setup={setupTop} deps={[which, x]} caption="Top: the integrand f(t), with the area from 0 to x shaded." />

<JSXBoard bbox={[-0.4, 7, 5.2, -2.5]} height={260} setup={setupBottom} deps={[which, x]} caption="Bottom: the accumulated area A(x) (red) and its tangent line (purple dotted). The tangent's slope is always f(x).">
	<Slider label="x" tex bind:value={x} min={0} max={5} step={0.01} />
	<div class="readout">
		<Tex math={`A(${x.toFixed(2)}) = \\int_0^{${x.toFixed(2)}} ${choices[which].tex}\\,dt = ${Ax.toFixed(3)}`} />
		<span class="slope"><Tex math={`\\text{slope of } A = f(${x.toFixed(2)}) = ${fx.toFixed(3)}`} /></span>
	</div>
</JSXBoard>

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
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.8rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
	.slope {
		color: #7b61c9;
	}
</style>
