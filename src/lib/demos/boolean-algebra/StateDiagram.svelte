<!--
	@component
	A static state diagram: states as circles, transitions as labelled arrows.

	<StateDiagram width={420} height={200}
		states={[{ id: 'A', x: 70, y: 100, sub: 'z = 0' }, …]}
		edges={[{ from: 'A', to: 'B', label: '1' }, { from: 'A', to: 'A', label: '0', loop: 'top' }, { from: 'C', to: 'A', label: '0', bend: 60 }]}
		start="A" alt="…" />

	- states: { id, x, y, label? (defaults to id), sub? (small second line, e.g. the output), accent? (colour class) }
	- edges:  { from, to, label, bend? (sideways bulge in px, + to the left of travel), loop? ('top' | 'bottom' | 'left' | 'right') }
	- start:  id of the start state, which gets a short incoming arrow from the left
-->
<script>
	import { Figure } from '#components';
	import Rich from './Rich.svelte';

	let { states, edges, start = undefined, r = 30, width, height, alt, caption = undefined, figWidth = undefined } = $props();

	const pid = $props.id();
	const byId = $derived(Object.fromEntries(states.map((/** @type {any} */ s) => [s.id, s])));

	/** @param {any} e */
	function geometry(e) {
		const a = byId[e.from];
		const b = byId[e.to];
		if (e.loop) {
			const dir = { top: [0, -1], bottom: [0, 1], left: [-1, 0], right: [1, 0] }[/** @type {'top'} */ (e.loop)];
			const [ux, uy] = dir;
			const [vx, vy] = [-uy, ux]; // sideways
			const spread = 0.55;
			const p1 = [a.x + r * (ux * Math.cos(spread) + vx * Math.sin(spread)), a.y + r * (uy * Math.cos(spread) + vy * Math.sin(spread))];
			const p2 = [a.x + r * (ux * Math.cos(spread) - vx * Math.sin(spread)), a.y + r * (uy * Math.cos(spread) - vy * Math.sin(spread))];
			const k = 2.1 * r;
			const c1 = [p1[0] + ux * k + vx * r * 0.7, p1[1] + uy * k + vy * r * 0.7];
			const c2 = [p2[0] + ux * k - vx * r * 0.7, p2[1] + uy * k - vy * r * 0.7];
			const top = [a.x + ux * (r + 0.8 * k), a.y + uy * (r + 0.8 * k)];
			return {
				d: `M ${p1[0]} ${p1[1]} C ${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${p2[0]} ${p2[1]}`,
				lx: top[0] + ux * 12,
				ly: top[1] + uy * 12 + 5
			};
		}
		const dx = b.x - a.x;
		const dy = b.y - a.y;
		const len = Math.hypot(dx, dy);
		const [tx, ty] = [dx / len, dy / len];
		const [nx, ny] = [ty, -tx]; // left of travel (y points down)
		const bend = e.bend ?? 0;
		// tilt the end points towards the bulge so curved arrows leave the circle cleanly
		const tilt = Math.atan2(2 * bend, len) * 0.9;
		const rot = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ t) => [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)];
		const [sx, sy] = rot(tx, ty, -tilt);
		const [ex, ey] = rot(-tx, -ty, tilt);
		const p1 = [a.x + r * sx, a.y + r * sy];
		const p2 = [b.x + r * ex, b.y + r * ey];
		const mid = [(a.x + b.x) / 2 + nx * bend, (a.y + b.y) / 2 + ny * bend];
		const ctrl = [2 * mid[0] - (p1[0] + p2[0]) / 2, 2 * mid[1] - (p1[1] + p2[1]) / 2];
		const off = e.labelOffset ?? 13;
		const side = bend < 0 ? -1 : 1;
		return {
			d: `M ${p1[0]} ${p1[1]} Q ${ctrl[0]} ${ctrl[1]} ${p2[0]} ${p2[1]}`,
			lx: mid[0] + side * nx * off,
			ly: mid[1] + side * ny * off + 5
		};
	}
</script>

<Figure {alt} {caption} width={figWidth ?? width}>
	<svg viewBox="0 0 {width} {height}">
		<defs>
			<marker id="state-arrow-{pid}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#2b3445" stroke="none" />
			</marker>
		</defs>
		{#if start}
			{@const s = byId[start]}
			<line x1={s.x - r - 34} y1={s.y} x2={s.x - r - 2} y2={s.y} class="ink" stroke-width="1.8" marker-end="url(#state-arrow-{pid})" />
		{/if}
		{#each edges as e}
			{@const g = geometry(e)}
			<path d={g.d} fill="none" class="ink" stroke-width="1.8" marker-end="url(#state-arrow-{pid})" />
			<text x={g.lx} y={g.ly} text-anchor="middle" class="small"><Rich text={e.label} italic /></text>
		{/each}
		{#each states as s}
			<circle cx={s.x} cy={s.y} {r} class="{s.accent ?? 'blue'} fill-{s.accent ?? 'blue'}" />
			{#if s.sub}
				<text x={s.x} y={s.y - 2} text-anchor="middle" font-weight="700">{s.label ?? s.id}</text>
				<text x={s.x} y={s.y + 14} text-anchor="middle" class="small muted"><Rich text={s.sub} italic /></text>
			{:else}
				<text x={s.x} y={s.y + 5} text-anchor="middle" font-weight="700">{s.label ?? s.id}</text>
			{/if}
		{/each}
	</svg>
</Figure>
