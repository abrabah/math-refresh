<!--
	@component
	Static diagram: the "ice-cream cone" solid above the cone z = √(x² + y²) and inside
	the unit sphere. (Angles are left unmarked: finding φ = π/4 is part of the exercise.)
	Used by the triple integrals lesson.
-->
<script>
	import { Figure } from '#components';
	import FigArrows from './FigArrows.svelte';
	import MathText from './MathText.svelte';
	import { view3d, steps, pts2, splitVisible } from './figureGeometry.js';

	const uid = $props.id();
	const V = view3d({ az: 20, el: 14, scale: 170, origin: [210, 300] });
	const c = Math.SQRT1_2; // rim height and radius
	const O = V.p([0, 0, 0]);
	const rim3 = steps(0, 2 * Math.PI, 120).map((t) => [c * Math.cos(t), c * Math.sin(t), c]);
	// the rim's front half is visible, the back half is behind the cap
	const towards = [V.dir[0], V.dir[1], 0];
	const rim = splitVisible(rim3, (q) => q[0] * towards[0] + q[1] * towards[1]);

	// the cone's outline: the generators whose screen direction from O is extreme
	const ang = (/** @type {number[]} */ q) => {
		const s = V.p(q);
		return Math.atan2(s[0] - O[0], O[1] - s[1]);
	};
	const sorted = [...rim3].sort((a, b) => ang(a) - ang(b));
	const T1 = V.p(sorted[0]);
	const T2 = V.p(sorted[sorted.length - 1]);

	// the cap's outline: the sphere's silhouette (a great circle facing the camera), above the rim
	const d = V.dir;
	const u1 = [-d[1], d[0], 0].map((v) => v / Math.hypot(d[0], d[1]));
	const u2 = [d[1] * u1[2] - d[2] * u1[1], d[2] * u1[0] - d[0] * u1[2], d[0] * u1[1] - d[1] * u1[0]];
	const sil = steps(0, 2 * Math.PI, 240)
		.map((t) => [0, 1, 2].map((k) => Math.cos(t) * u1[k] + Math.sin(t) * u2[k]))
		.filter((q) => q[2] >= c)
		.sort((a, b) => V.p(a)[0] - V.p(b)[0])
		.map((q) => V.p(q));

	const top = V.p([0, 0, 1]);
	const zEnd = V.p([0, 0, 1.3]);
	const fill = '#e7eefa'; // opaque, so overlapping pieces don't darken
</script>

<Figure
	alt="An ice-cream cone shape with its point at the origin: the cone z = √(x² + y²) opening upwards, capped by part of the sphere x² + y² + z² = 1. The rim where they meet is a circle; its back half is dashed."
	caption="Above the cone and inside the sphere: a cone with a rounded scoop on top."
	width={480}
>
	<svg viewBox="0 40 440 290">
		<FigArrows {uid} />
		<polygon points={pts2([O, T1, T2])} {fill} stroke="none" />
		<polygon points={V.pts(rim3)} {fill} stroke="none" />
		<polygon points={pts2(sil)} {fill} stroke="none" />
		<!-- rim: back half hidden -->
		{#each rim.back as run, i (i)}
			<polyline points={V.pts(run)} fill="none" class="blue dash" />
		{/each}
		<!-- z-axis inside, then out of the top -->
		<line x1={O[0]} y1={O[1]} x2={top[0]} y2={top[1]} class="ink dash" />
		<line x1={top[0]} y1={top[1]} x2={zEnd[0]} y2={zEnd[1]} class="ink" stroke-width="1.5" marker-end="url(#{uid}-ink)" />
		<text x={zEnd[0] + 10} y={zEnd[1] + 10} class="var">z</text>

		<!-- the outline -->
		<polyline points={pts2([T1, O, T2])} fill="none" class="blue" />
		<polyline points={pts2(sil)} fill="none" class="blue" />
		{#each rim.front as run, i (i)}
			<polyline points={V.pts(run)} fill="none" class="blue" />
		{/each}

		<!-- the two surfaces -->
		<line x1={T1[0] - 6} y1={(T1[1] + O[1]) / 2} x2={(T1[0] + O[0]) / 2 - 4} y2={(T1[1] + O[1]) / 2} class="muted" stroke-width="1" />
		<text x={T1[0] - 10} y={(T1[1] + O[1]) / 2 + 5} text-anchor="end" class="blue"><MathText text="z = √(x² + y²)" /></text>
		<text x={T2[0] - 10} y={sil[sil.length - 1][1] - 62} class="blue"><MathText text="x² + y² + z² = 1" /></text>
		<circle cx={O[0]} cy={O[1]} r="3.5" fill="#2b3445" stroke="none" />
		<text x={O[0] + 10} y={O[1] + 18}>O</text>
	</svg>
</Figure>
