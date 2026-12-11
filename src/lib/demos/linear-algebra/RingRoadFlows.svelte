<!--
	@component
	Static diagram: a one-way ring road through junctions A → B → C → D → A with flows x₁…x₄,
	300 cars/h entering at A, 200 leaving at B, 150 entering at C and 250 leaving at D.
	Used by the mixed problems of the linear algebra module.
-->
<script>
	import { Figure } from '#components';

	const J = { A: [150, 70], B: [330, 70], C: [330, 220], D: [150, 220] };
	const r = 16; // junction radius
	// ring segments, each from one junction to the next, shortened to the circles
	const ring = [
		{ from: J.A, to: J.B, label: '₁', at: [240, 58], anchor: 'middle' },
		{ from: J.B, to: J.C, label: '₂', at: [344, 150], anchor: 'start' },
		{ from: J.C, to: J.D, label: '₃', at: [240, 244], anchor: 'middle' },
		{ from: J.D, to: J.A, label: '₄', at: [136, 150], anchor: 'end' }
	].map((s) => {
		const dx = s.to[0] - s.from[0];
		const dy = s.to[1] - s.from[1];
		const l = Math.hypot(dx, dy);
		return { ...s, x1: s.from[0] + (dx / l) * r, y1: s.from[1] + (dy / l) * r, x2: s.to[0] - (dx / l) * (r + 2), y2: s.to[1] - (dy / l) * (r + 2) };
	});
	// outside traffic: in at A and C, out at B and D (diagonally away from the ring)
	const ext = [
		{ j: J.A, dir: [-1, -1], into: true, n: '300' },
		{ j: J.B, dir: [1, -1], into: false, n: '200' },
		{ j: J.C, dir: [1, 1], into: true, n: '150' },
		{ j: J.D, dir: [-1, 1], into: false, n: '250' }
	].map((e) => {
		const k = Math.SQRT1_2;
		const near = [e.j[0] + e.dir[0] * k * (r + 3), e.j[1] + e.dir[1] * k * (r + 3)];
		const far = [e.j[0] + e.dir[0] * k * (r + 52), e.j[1] + e.dir[1] * k * (r + 52)];
		const [p, q] = e.into ? [far, near] : [near, far];
		const lab = [e.j[0] + e.dir[0] * k * (r + 62), e.j[1] + e.dir[1] * k * (r + 62) + 5];
		return { ...e, p, q, lab };
	});
</script>

<Figure
	alt="A square one-way ring road through junctions A, B, C, D, clockwise. Flow x1 runs from A to B, x2 from B to C, x3 from C to D and x4 from D to A. 300 cars per hour enter at A, 200 leave at B, 150 enter at C and 250 leave at D."
	caption="Arrows show the direction of traffic; numbers are cars per hour joining or leaving."
	width={440}
>
	<svg viewBox="40 0 400 290">
		<defs>
			<marker id="ring-road-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#3d7dd8" stroke="none" />
			</marker>
			<marker id="ring-road-arrow-ext" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#e05d5d" stroke="none" />
			</marker>
		</defs>

		{#each ring as s}
			<line x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} class="blue" stroke-width="3" marker-end="url(#ring-road-arrow)" />
			<text x={s.at[0]} y={s.at[1] + 5} text-anchor={s.anchor} class="blue"><tspan class="var">x</tspan>{s.label}</text>
		{/each}
		{#each ext as e}
			<line x1={e.p[0]} y1={e.p[1]} x2={e.q[0]} y2={e.q[1]} class="red" stroke-width="2" marker-end="url(#ring-road-arrow-ext)" />
			<text x={e.lab[0]} y={e.lab[1]} text-anchor={e.dir[0] < 0 ? 'end' : 'start'} class="red">{e.n}</text>
		{/each}
		{#each Object.entries(J) as [name, [x, y]]}
			<circle cx={x} cy={y} r={r} fill="#ffffff" class="ink" />
			<text {x} y={y + 5} text-anchor="middle">{name}</text>
		{/each}
	</svg>
</Figure>
