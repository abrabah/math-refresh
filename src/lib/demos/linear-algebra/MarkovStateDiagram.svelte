<!--
	@component
	Static diagram: the state diagram of a 2- or 3-state Markov chain. Each arrow j → i is labelled
	with P[i][j] (column j says where state j's contents go). Arrows with probability 0 are left out.
	Used by the diagonalisation lesson and the mixed problems.

	<MarkovStateDiagram names={['sunny', 'rainy']} P={[[0.9, 0.5], [0.1, 0.5]]} alt="…" caption="…" />
	<MarkovStateDiagram names={['A', 'B', 'C']} P={[[0.8, 0.1, 0.2], [0.1, 0.7, 0.3], [0.1, 0.2, 0.5]]} alt="…" />
-->
<script>
	import { Figure } from '#components';

	let { names, P, alt, caption = undefined, width = undefined } = $props();

	const R = 32; // node radius
	const n = $derived(names.length);
	const nodes = $derived(
		n === 2
			? [[140, 120], [340, 120]]
			: [[130, 95], [350, 95], [240, 255]]
	);
	const centre = $derived([
		nodes.reduce((/** @type {number} */ s, /** @type {number[]} */ p) => s + p[0], 0) / n,
		nodes.reduce((/** @type {number} */ s, /** @type {number[]} */ p) => s + p[1], 0) / n
	]);

	/** @param {number[]} v @param {number} t */
	const rot = (v, t) => [v[0] * Math.cos(t) - v[1] * Math.sin(t), v[0] * Math.sin(t) + v[1] * Math.cos(t)];
	/** @param {number[]} v */
	const unit = (v) => {
		const l = Math.hypot(v[0], v[1]);
		return [v[0] / l, v[1] / l];
	};
	/** @param {number[]} a @param {number[]} b @param {number} k */
	const add = (a, b, k = 1) => [a[0] + k * b[0], a[1] + k * b[1]];
	const fmt = (/** @type {number} */ x) => String(Math.round(x * 100) / 100);

	// arrows between different states, each bent to its own left so the two directions separate
	const arcs = $derived.by(() => {
		const out = [];
		for (let j = 0; j < n; j++)
			for (let i = 0; i < n; i++) {
				if (i === j || !P[i][j]) continue;
				const d = unit([nodes[i][0] - nodes[j][0], nodes[i][1] - nodes[j][1]]);
				const nrm = [-d[1], d[0]];
				const s = add(nodes[j], rot(d, 0.5), R);
				const e = add(nodes[i], rot([-d[0], -d[1]], -0.5), R + 2);
				const mid = [(nodes[i][0] + nodes[j][0]) / 2, (nodes[i][1] + nodes[j][1]) / 2];
				const c = add(mid, nrm, 36);
				const lab = add(mid, nrm, 40);
				out.push({ d: `M${s.join(',')} Q${c.join(',')} ${e.join(',')}`, lab, p: P[i][j] });
			}
		return out;
	});
	// self-loops, pointing away from the centre of the diagram
	const loops = $derived(
		nodes.map((/** @type {number[]} */ c, /** @type {number} */ k) => {
			const u = unit([c[0] - centre[0], c[1] - centre[1]]);
			const s = add(c, rot(u, -0.45), R);
			const e = add(c, rot(u, 0.45), R + 2);
			const c1 = add(c, rot(u, -0.62), 112);
			const c2 = add(c, rot(u, 0.62), 112);
			const lab = add(c, u, 96);
			return { d: `M${s.join(',')} C${c1.join(',')} ${c2.join(',')} ${e.join(',')}`, lab, p: P[k][k] };
		})
	);
	const box = $derived(n === 2 ? '0 45 480 150' : '0 0 480 375');
</script>

<Figure {alt} {caption} width={width ?? (n === 2 ? 440 : 400)}>
	<svg viewBox={box}>
		<defs>
			<marker id="markov-diagram-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
		</defs>

		{#each arcs as a}
			<path d={a.d} fill="none" class="muted" stroke-width="1.6" marker-end="url(#markov-diagram-arrow)" />
			<text x={a.lab[0]} y={a.lab[1] + 5} text-anchor="middle">{fmt(a.p)}</text>
		{/each}
		{#each loops as l}
			{#if l.p}
				<path d={l.d} fill="none" class="muted" stroke-width="1.6" marker-end="url(#markov-diagram-arrow)" />
				<text x={l.lab[0]} y={l.lab[1] + 5} text-anchor="middle">{fmt(l.p)}</text>
			{/if}
		{/each}
		{#each nodes as c, k}
			<circle cx={c[0]} cy={c[1]} r={R} class="fill-blue blue" />
			<text x={c[0]} y={c[1] + 5} text-anchor="middle" class="blue">{names[k]}</text>
		{/each}
	</svg>
</Figure>
