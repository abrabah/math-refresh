<!--
	@component
	Two function machines in a row. Feed in x, watch it go through the first machine,
	then the second. Swap the order to see that g(f(x)) and f(g(x)) usually differ.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	const f = (/** @type {number} */ x) => 2 * x + 1;
	const g = (/** @type {number} */ x) => x * x;
	const machines = {
		f: { fn: f, tex: 'f(x) = 2x + 1', rule: '\\times 2,\\ +1' },
		g: { fn: g, tex: 'g(x) = x^2', rule: '\\text{square}' }
	};

	let x = $state(1);
	let fFirst = $state(true);

	const first = $derived(fFirst ? 'f' : 'g');
	const second = $derived(fFirst ? 'g' : 'f');
	const mid = $derived(machines[first].fn(x));
	const out = $derived(machines[second].fn(mid));

	const fmt = (/** @type {number} */ v) => String(Math.round(v * 100) / 100);

	/** @param {any} board */
	function setup(board) {
		board.create('functiongraph', [(/** @type {number} */ t) => g(f(t))], { strokeColor: colors.blue, highlight: false });
		board.create('functiongraph', [(/** @type {number} */ t) => f(g(t))], { strokeColor: colors.red, dash: 2, highlight: false });
		board.create('point', [() => x, () => g(f(x))], { name: 'g(f(x))', fixed: true, color: colors.blue, size: 4 });
		board.create('point', [() => x, () => f(g(x))], { name: 'f(g(x))', fixed: true, color: colors.red, size: 4 });
	}
</script>

<div class="machine">
	<div class="box input"><span class="label">input</span><Tex math={`x = ${fmt(x)}`} /></div>
	<div class="arrow">→</div>
	<div class="box m" class:mf={first === 'f'} class:mg={first === 'g'}>
		<span class="label">machine {first}</span><Tex math={machines[first].rule} />
	</div>
	<div class="arrow">→</div>
	<div class="box"><span class="label">{first}(x)</span><Tex math={fmt(mid)} /></div>
	<div class="arrow">→</div>
	<div class="box m" class:mf={second === 'f'} class:mg={second === 'g'}>
		<span class="label">machine {second}</span><Tex math={machines[second].rule} />
	</div>
	<div class="arrow">→</div>
	<div class="box output"><span class="label">{second}({first}(x))</span><Tex math={fmt(out)} /></div>
</div>

<JSXBoard bbox={[-3.5, 12, 3.5, -2]} height={300} {setup} deps={x} caption="Blue: g(f(x)) = (2x + 1)². Red dashed: f(g(x)) = 2x² + 1. Same two machines, different order, different function.">
	<Slider label="x" tex bind:value={x} min={-3} max={3} step={0.1} />
	<div class="controls">
		<button onclick={() => (fFirst = !fFirst)}>Swap the order</button>
		<Tex math={`${second}(${first}(${fmt(x)})) = ${second}(${fmt(mid)}) = ${fmt(out)}`} />
		<span class="muted"><Tex math={`${machines.f.tex},\\quad ${machines.g.tex}`} /></span>
	</div>
</JSXBoard>

<style>
	.machine {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.4rem;
		margin: 1.5rem 0 0;
		font-family: var(--font-ui);
	}
	.box {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.15rem;
		min-width: 4.5rem;
		padding: 0.45rem 0.7rem;
		border: 1px solid var(--border);
		border-radius: 8px;
		background: var(--surface);
	}
	.box.m {
		border-width: 2px;
		border-radius: 12px;
	}
	.mf {
		border-color: #3d7dd8;
		background: #3d7dd81a;
	}
	.mg {
		border-color: #2a9d8f;
		background: #2a9d8f1a;
	}
	.output {
		border-color: #e05d5d;
	}
	.label {
		font-size: 0.75rem;
		color: var(--text-muted);
	}
	.arrow {
		font-size: 1.3rem;
		color: var(--text-muted);
	}
	.controls {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.6rem 1.2rem;
		margin-top: 0.4rem;
	}
	button {
		font: inherit;
		font-size: 0.85rem;
		padding: 0.25rem 0.8rem;
		border: 1px solid var(--accent);
		border-radius: 999px;
		background: var(--accent);
		color: #fff;
		cursor: pointer;
	}
	.muted {
		color: var(--text-muted);
		font-size: 0.9rem;
	}
</style>
