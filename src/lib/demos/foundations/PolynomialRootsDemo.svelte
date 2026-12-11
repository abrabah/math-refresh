<!--
	@component
	Build a polynomial from its roots: p(x) = a(x − r1)(x − r2)(x − r3) (or a quadratic).
	Slide the roots and the leading coefficient; watch the x-intercepts, the end behaviour,
	and what happens at a repeated root (the graph touches instead of crossing).
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let a = $state(0.5);
	let r1 = $state(-2);
	let r2 = $state(0.5);
	let r3 = $state(2.5);
	let degree = $state(3);

	const roots = $derived(degree === 3 ? [r1, r2, r3] : [r1, r2]);
	const p = (/** @type {number} */ x) => roots.reduce((acc, r) => acc * (x - r), a);

	/** distinct roots with their multiplicities */
	const grouped = $derived.by(() => {
		/** @type {{ r: number, m: number }[]} */
		const out = [];
		for (const r of roots) {
			const g = out.find((o) => Math.abs(o.r - r) < 1e-9);
			if (g) g.m++;
			else out.push({ r, m: 1 });
		}
		return out.sort((u, v) => u.r - v.r);
	});

	const num = (/** @type {number} */ v) => (Math.round(v * 100) / 100).toString();
	const factor = (/** @type {number} */ r) => (Math.abs(r) < 1e-9 ? 'x' : r > 0 ? `(x - ${num(r)})` : `(x + ${num(-r)})`);
	const formula = $derived(
		`p(x) = ${num(a)}\\,` + grouped.map((g) => factor(g.r) + (g.m > 1 ? `^{${g.m}}` : '')).join('')
	);

	const left = $derived(a === 0 ? '0' : (degree % 2 === 0) === a > 0 ? '+\\infty' : '-\\infty');
	const right = $derived(a === 0 ? '0' : a > 0 ? '+\\infty' : '-\\infty');

	/** @param {any} board */
	function setup(board) {
		board.create('functiongraph', [(/** @type {number} */ x) => p(x)], { strokeColor: colors.blue, highlight: false });
		const pts = [0, 1, 2].map((i) =>
			board.create('point', [() => roots[i] ?? 0, 0], {
				name: '',
				fixed: true,
				size: 4,
				color: colors.red,
				visible: i < degree
			})
		);
		return () => pts.forEach((pt, i) => pt.setAttribute({ visible: i < degree }));
	}
</script>

<JSXBoard bbox={[-4.5, 6, 4.5, -6]} height={360} {setup} deps={[a, r1, r2, r3, degree]} caption="Red dots are the roots. Make two roots equal and the graph only touches the axis there.">
	<div class="degree">
		Degree:
		<label><input type="radio" bind:group={degree} value={2} /> 2 (quadratic)</label>
		<label><input type="radio" bind:group={degree} value={3} /> 3 (cubic)</label>
	</div>
	<Slider label="a" tex bind:value={a} min={-2} max={2} step={0.1} />
	<Slider label="r_1" tex bind:value={r1} min={-4} max={4} step={0.1} />
	<Slider label="r_2" tex bind:value={r2} min={-4} max={4} step={0.1} />
	{#if degree === 3}
		<Slider label="r_3" tex bind:value={r3} min={-4} max={4} step={0.1} />
	{/if}
	<div class="readout">
		<Tex math={formula} />
		<span>
			<Tex math={`x \\to -\\infty:\\ p \\to ${left}`} />, <Tex math={`x \\to +\\infty:\\ p \\to ${right}`} />
		</span>
	</div>
	{#if grouped.some((g) => g.m > 1)}
		<p class="note">
			Repeated root at <Tex math={grouped.filter((g) => g.m > 1).map((g) => `x = ${num(g.r)}`).join(',\\ ')} />:
			{grouped.find((g) => g.m > 1)?.m === 2 ? 'even multiplicity, so the graph bounces off the axis.' : 'odd multiplicity 3, so the graph crosses but flattens out.'}
		</p>
	{/if}
</JSXBoard>

<style>
	.degree {
		display: flex;
		gap: 1rem;
		font-size: 0.9rem;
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
	.note {
		margin: 0.4rem 0 0;
		font-size: 0.9rem;
		color: #e05d5d;
	}
</style>
