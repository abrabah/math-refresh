<!--
	@component
	Static diagram: an oriented surface S (a dome) with upward unit normals n, and its boundary
	curve C on the floor, walked counter-clockwise seen from above: the right-hand rule.
	Used by the surface integrals lesson (Stokes' theorem).
-->
<script>
	import { Figure } from '#components';
	import FigArrows from './FigArrows.svelte';
	import { view3d, steps, pts2, splitVisible, arrowAt, hull } from './figureGeometry.js';

	const uid = $props.id();
	const h = 0.85;
	const V = view3d({ az: 25, el: 22, scale: 150, origin: [240, 225] });
	const z = (/** @type {number} */ x, /** @type {number} */ y) => h * (1 - x * x - y * y);
	/** @type {number[][]} */
	const dome = [];
	for (const r of steps(0, 1, 12)) for (const t of steps(0, 2 * Math.PI, 48)) dome.push(V.p([r * Math.cos(t), r * Math.sin(t), z(r * Math.cos(t), r * Math.sin(t))]));
	const outline = pts2(hull(dome));
	const rim3 = steps(0, 2 * Math.PI, 160).map((t) => [Math.cos(t), Math.sin(t), 0]);
	const rim = splitVisible(rim3, (q) => q[0] * V.dir[0] + q[1] * V.dir[1]);
	const front = rim.front.map((run) => run.map((q) => V.p(q)));
	const longest = front.reduce((a, b) => (b.length > a.length ? b : a), front[0]);
	// meridian-ish shading lines, to show the dome's shape
	const lat = [0.45, 0.75].map((r) => splitVisible(steps(0, 2 * Math.PI, 100).map((t) => [r * Math.cos(t), r * Math.sin(t), z(r, 0)]), (q) => q[0] * V.dir[0] + q[1] * V.dir[1] + 0.2));

	const normalAt = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ L) => {
		const n = [2 * h * x, 2 * h * y, 1];
		const l = Math.hypot(...n);
		const p0 = [x, y, z(x, y)];
		return [V.p(p0), V.p(p0.map((q, i) => q + (L * n[i]) / l))];
	};
	const normals = [normalAt(0, 0, 0.42), normalAt(0.55, -0.3, 0.38), normalAt(0.5, 0.5, 0.38)];
	// the right-hand curl around the top normal
	const top = h + 0.22;
	const curl = steps(-2.6, 2.4, 40).map((t) => V.p([0.13 * Math.cos(t), 0.13 * Math.sin(t), top]));
</script>

<Figure
	alt="A dome-shaped surface S standing on a circle C in the floor. Red arrows n stick out of the dome, perpendicular to it and pointing up and away. The circle C has arrows going counter-clockwise when seen from above. A small curled arrow round the top normal turns the same way, like the fingers of a right hand whose thumb points along n."
	caption="Right-hand rule: thumb along n, and your fingers curl the way C goes. Walk along C with your head along n and S is on your left."
	width={460}
>
	<svg viewBox="50 15 390 290">
		<FigArrows {uid} />
		{#each rim.back as run, i (i)}
			<polyline points={V.pts(run)} fill="none" class="blue dash" />
		{/each}
		<polygon points={outline} class="fill-blue" stroke="none" />
		{#each lat as l, i (i)}
			{#each l.front as run, j (j)}
				<polyline points={V.pts(run)} fill="none" class="muted" stroke-width="0.8" />
			{/each}
		{/each}
		<polyline points={outline} fill="none" class="muted" stroke-width="1" />
		{#each front as run, i (i)}
			<polyline points={pts2(run)} fill="none" class="blue" stroke-width="2.5" />
		{/each}
		{#each [0.3, 0.7] as f (f)}
			<line {...arrowAt(longest, f)} class="blue" stroke-width="2.5" marker-end="url(#{uid}-blue)" />
		{/each}

		{#each normals as [a, b], i (i)}
			<circle cx={a[0]} cy={a[1]} r="2.5" fill="#e05d5d" stroke="none" />
			<line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} class="red" stroke-width="2.2" marker-end="url(#{uid}-red)" />
		{/each}
		<polyline points={pts2(curl)} fill="none" class="red" stroke-width="1.5" />
		<line {...arrowAt(curl, 1, 5)} class="red" stroke-width="1.5" marker-end="url(#{uid}-red)" />

		<text x={normals[0][1][0] + 12} y={normals[0][1][1] + 4} font-weight="bold" class="red">n</text>
		<text x={V.p([0.75, -0.15, z(0.75, -0.15)])[0]} y={V.p([0.75, -0.15, z(0.75, -0.15)])[1]} class="var" font-size="20">S</text>
		<text x={V.p([1, -0.55, 0])[0] - 20} y={V.p([1, -0.55, 0])[1] + 26} class="var blue">C</text>
	</svg>
</Figure>
