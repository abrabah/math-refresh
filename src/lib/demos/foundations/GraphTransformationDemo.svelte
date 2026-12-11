<!--
	@component
	Pick a base function f and transform it into y = a·f(b(x − c)) + d.
	Three key points of the base graph (grey) are mapped to the new graph (red),
	showing the rule (x, y) ↦ (x/b + c, a·y + d).
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	const bases = [
		{ name: 'x²', tex: 'x^2', fn: (/** @type {number} */ x) => x * x, keys: [[-1, 1], [0, 0], [1, 1]] },
		{ name: '|x|', tex: '\\lvert x \\rvert', fn: Math.abs, keys: [[-1, 1], [0, 0], [1, 1]] },
		{ name: '√x', tex: '\\sqrt{x}', fn: Math.sqrt, keys: [[0, 0], [1, 1], [4, 2]] },
		{ name: 'sin x', tex: '\\sin x', fn: Math.sin, keys: [[0, 0], [Math.PI / 2, 1], [Math.PI, 0]] }
	];

	let which = $state(0);
	let a = $state(1);
	let b = $state(1);
	let c = $state(0);
	let d = $state(0);

	const base = $derived(bases[which]);

	const g = (/** @type {number} */ x) => a * base.fn(b * (x - c)) + d;
	/** @param {number[]} p */
	const image = (p) => (b === 0 ? [NaN, NaN] : [p[0] / b + c, a * p[1] + d]);

	const fmt = (/** @type {number} */ v) => String(Math.round(v * 100) / 100);
	/** "x - 2", "x + 1.5" or "x" */
	const minus = (/** @type {string} */ name, /** @type {number} */ v) => (v === 0 ? name : v > 0 ? `${name} - ${fmt(v)}` : `${name} + ${fmt(-v)}`);
	const plus = (/** @type {number} */ v) => (v === 0 ? '' : v > 0 ? ` + ${fmt(v)}` : ` - ${fmt(-v)}`);

	const formula = $derived(`y = ${a === 1 ? '' : a === -1 ? '-' : fmt(a) + '\\,'}f\\big(${b === 1 ? '' : b === -1 ? '-' : fmt(b)}(${minus('x', c)})\\big)${plus(d)}`);
	const pointsTex = $derived(
		base.keys
			.map((p) => {
				const q = image(p);
				return `(${fmt(p[0])}, ${fmt(p[1])}) \\mapsto ${Number.isFinite(q[0]) ? `(${fmt(q[0])}, ${fmt(q[1])})` : '\\text{?}'}`;
			})
			.join(',\\quad ')
	);

	function reset() {
		a = 1;
		b = 1;
		c = 0;
		d = 0;
	}

	/** @param {any} board */
	function setup(board) {
		board.create('functiongraph', [(/** @type {number} */ x) => base.fn(x)], { strokeColor: colors.gray, dash: 2, strokeWidth: 1.5, highlight: false });
		board.create('functiongraph', [(/** @type {number} */ x) => g(x)], { strokeColor: colors.blue, highlight: false });
		for (let k = 0; k < 3; k++) {
			const P = board.create('point', [() => base.keys[k][0], () => base.keys[k][1]], { name: '', fixed: true, size: 3, color: colors.gray, highlight: false });
			const Q = board.create('point', [() => image(base.keys[k])[0], () => image(base.keys[k])[1]], { name: '', fixed: true, size: 4, color: colors.red, highlight: false });
			board.create('arrow', [P, Q], { strokeColor: colors.red, strokeOpacity: 0.4, dash: 1, strokeWidth: 1.5, highlight: false });
		}
	}
</script>

<JSXBoard bbox={[-7, 7, 7, -5]} height={380} grid {setup} deps={[which, a, b, c, d]} caption="Grey dashed: the base graph y = f(x). Blue: the transformed graph. Arrows show where three key points move.">
	<div class="bases">
		<span>Base function:</span>
		{#each bases as option, i (option.name)}
			<button class:active={which === i} onclick={() => (which = i)}><Tex math={`f(x) = ${option.tex}`} /></button>
		{/each}
		<button onclick={reset}>Reset</button>
	</div>
	<Slider label="a" tex bind:value={a} min={-3} max={3} step={0.25} />
	<Slider label="b" tex bind:value={b} min={-3} max={3} step={0.25} />
	<Slider label="c" tex bind:value={c} min={-4} max={4} step={0.25} />
	<Slider label="d" tex bind:value={d} min={-4} max={4} step={0.25} />
	<div class="readout">
		<div><Tex math={formula} /></div>
		<div class="map"><Tex math={pointsTex} /></div>
		{#if b === 0}<div class="warn">With b = 0 every input becomes f(0): the graph collapses to a horizontal line.</div>{/if}
	</div>
</JSXBoard>

<style>
	.bases {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem;
		margin-bottom: 0.4rem;
		font-size: 0.9rem;
	}
	button {
		border: 1px solid var(--border);
		background: var(--surface);
		border-radius: 6px;
		padding: 0.15rem 0.55rem;
		cursor: pointer;
		font: inherit;
	}
	button.active {
		border-color: var(--accent);
		background: var(--accent);
		color: #fff;
	}
	.readout {
		margin-top: 0.4rem;
		font-size: 0.95rem;
		display: grid;
		gap: 0.3rem;
	}
	.map {
		color: #e05d5d;
		overflow-x: auto;
	}
	.warn {
		font-size: 0.85rem;
		color: var(--text-muted);
	}
</style>
