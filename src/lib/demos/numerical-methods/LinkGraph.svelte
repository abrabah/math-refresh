<!--
	@component
	Static diagram: a small web as a directed graph. Each page is a circle; each link an arrow.
	A pair of links in both directions is drawn as two curved arrows.

	<LinkGraph nodes={[{ id: '1', x: 80, y: 60 }, …]} links={[['1', '2'], …]} alt="…" caption="…" />
-->
<script>
	import { Figure } from '#components';

	/** @typedef {{ id: string, x: number, y: number }} Node */
	let {
		/** @type {Node[]} */ nodes,
		/** @type {[string, string][]} */ links,
		alt,
		caption = undefined,
		width = 360,
		uid = 'g'
	} = $props();

	const r = 22;
	const byId = $derived(Object.fromEntries(nodes.map((n) => [n.id, n])));
	const minX = $derived(Math.min(...nodes.map((n) => n.x)) - r - 20);
	const minY = $derived(Math.min(...nodes.map((n) => n.y)) - r - 20);
	const maxX = $derived(Math.max(...nodes.map((n) => n.x)) + r + 20);
	const maxY = $derived(Math.max(...nodes.map((n) => n.y)) + r + 20);

	const paths = $derived(
		links.map(([a, b]) => {
			const p = byId[a];
			const q = byId[b];
			const both = links.some(([c, d]) => c === b && d === a);
			const dx = q.x - p.x;
			const dy = q.y - p.y;
			const len = Math.hypot(dx, dy);
			const ux = dx / len;
			const uy = dy / len;
			// normal, to bend two-way links apart
			const bend = both ? 0.3 : 0;
			const nx = -uy;
			const ny = ux;
			const s = [p.x + r * (ux * Math.cos(bend) + nx * Math.sin(bend)), p.y + r * (uy * Math.cos(bend) + ny * Math.sin(bend))];
			const e = [q.x - (r + 3) * (ux * Math.cos(bend) - nx * Math.sin(bend)), q.y - (r + 3) * (uy * Math.cos(bend) - ny * Math.sin(bend))];
			const mx = (p.x + q.x) / 2 + nx * len * 0.14 * (both ? 1 : 0);
			const my = (p.y + q.y) / 2 + ny * len * 0.14 * (both ? 1 : 0);
			return `M${s[0].toFixed(1)},${s[1].toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${e[0].toFixed(1)},${e[1].toFixed(1)}`;
		})
	);
</script>

<Figure {alt} {caption} {width}>
	<svg viewBox="{minX} {minY} {maxX - minX} {maxY - minY}">
		<defs>
			<marker id="linkgraph-{uid}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#3d7dd8" stroke="none" />
			</marker>
		</defs>
		{#each paths as d}
			<path {d} fill="none" class="blue" stroke-width="1.8" marker-end="url(#linkgraph-{uid})" />
		{/each}
		{#each nodes as n}
			<circle cx={n.x} cy={n.y} r={r} fill="#fff" class="ink" stroke-width="2" />
			<text x={n.x} y={n.y + 6} text-anchor="middle">{n.id}</text>
		{/each}
	</svg>
</Figure>
