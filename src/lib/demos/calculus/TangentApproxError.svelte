<!--
	@component
	Linear (tangent-line) approximation with a live error readout.
	Pick a function, a base point a and a step dx: the demo compares the true value
	f(a + dx) with the tangent-line value L(a + dx) = f(a) + f'(a) dx.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	const choices = [
		{ name: '√x', tex: '\\sqrt{x}', f: Math.sqrt, df: (/** @type {number} */ x) => 1 / (2 * Math.sqrt(x)), a: [0.5, 8], a0: 4, xmin: 0, bbox: [-1, 4, 10, -1] },
		{ name: 'sin x', tex: '\\sin x', f: Math.sin, df: Math.cos, a: [-3, 3], a0: 0, xmin: -Infinity, bbox: [-4, 2, 4, -2] },
		{ name: 'eˣ', tex: 'e^{x}', f: Math.exp, df: Math.exp, a: [-2, 1.5], a0: 0, xmin: -Infinity, bbox: [-3, 6, 3, -1] },
		{ name: 'ln x', tex: '\\ln x', f: Math.log, df: (/** @type {number} */ x) => 1 / x, a: [0.3, 5], a0: 1, xmin: 0.01, bbox: [-0.5, 3, 7, -3] }
	];

	let which = $state(0);
	let a = $state(4);
	let dx = $state(0.5);

	const c = $derived(choices[which]);
	const x = $derived(Math.max(a + dx, c.xmin + 1e-6));
	const fx = $derived(c.f(x));
	const Lx = $derived(c.f(a) + c.df(a) * (x - a));
	const err = $derived(fx - Lx);
	const rel = $derived(fx !== 0 ? Math.abs(err / fx) * 100 : NaN);

	/** @param {number} i */
	function pick(i) {
		which = i;
		a = choices[i].a0;
		dx = 0.5;
	}

	/** @param {any} board */
	function setup(board) {
		board.create('functiongraph', [(/** @type {number} */ t) => (t > c.xmin ? c.f(t) : NaN)], { strokeColor: colors.blue });
		board.create('functiongraph', [(/** @type {number} */ t) => c.f(a) + c.df(a) * (t - a)], { strokeColor: colors.red, dash: 2, strokeWidth: 2 });
		const P = board.create('point', [() => a, () => c.f(a)], { name: 'P', fixed: true, color: colors.red, size: 4 });
		const Q = board.create('point', [() => x, () => fx], { name: 'f(a+dx)', fixed: true, color: colors.blue, size: 3 });
		const R = board.create('point', [() => x, () => Lx], { name: 'L(a+dx)', fixed: true, color: colors.purple, size: 3 });
		board.create('segment', [Q, R], { strokeColor: colors.orange, strokeWidth: 4 });
		const foot = board.create('point', [() => x, () => c.f(a)], { visible: false });
		board.create('segment', [P, foot], { strokeColor: colors.gray, dash: 1 });
		let shown = -1;
		return () => {
			if (shown !== which) {
				board.setBoundingBox(c.bbox, false);
				shown = which;
			}
		};
	}
</script>

<JSXBoard bbox={choices[0].bbox} height={360} {setup} deps={[which, a, dx]} caption="Blue: the function. Dashed red: its tangent line at P. Orange: the error of the approximation.">
	<div class="choices">
		{#each choices as ch, i (ch.name)}
			<button class="btn small" class:primary={which === i} onclick={() => pick(i)}>{ch.name}</button>
		{/each}
	</div>
	<Slider label="a" tex bind:value={a} min={c.a[0]} max={c.a[1]} step={0.05} />
	<Slider label="dx" tex bind:value={dx} min={-2} max={2} step={0.01} />
	<div class="readout">
		<Tex math={`f(${x.toFixed(2)}) = ${fx.toFixed(5)}`} />
		<Tex math={`L(${x.toFixed(2)}) = ${Lx.toFixed(5)}`} />
		<span class="err"><Tex math={`\\text{error} = ${err.toFixed(5)}\\ \\ (${Number.isFinite(rel) ? rel.toFixed(2) : '–'}\\%)`} /></span>
	</div>
</JSXBoard>

<style>
	.choices {
		display: flex;
		gap: 0.4rem;
		flex-wrap: wrap;
		margin-bottom: 0.3rem;
	}
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 1rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
	.err {
		color: #e07b39;
	}
</style>
