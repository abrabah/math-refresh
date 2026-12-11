<!--
	@component
	Static diagram: a region D with its boundary C walked counter-clockwise, and at one point the
	unit tangent T and the outward unit normal n (T turned 90° clockwise).
	Used by the Green's theorem lesson (flux form).
-->
<script>
	import { Figure } from '#components';
	import FigArrows from './FigArrows.svelte';
	import { steps, pts2, arrowAt } from './figureGeometry.js';

	const uid = $props.id();
	const s = 105;
	const ox = 200;
	const oy = 165;
	const rad = (/** @type {number} */ t) => 1 + 0.16 * Math.cos(2 * t) + 0.08 * Math.sin(3 * t);
	const at = (/** @type {number} */ t) => [rad(t) * Math.cos(t), rad(t) * Math.sin(t)];
	const S = (/** @type {number[]} */ q) => [ox + s * q[0], oy - s * q[1]];
	const curve = steps(0, 2 * Math.PI, 200).map((t) => S(at(t)));
	const t0 = 0.22;
	const p0 = at(t0);
	const e = 1e-4;
	const d = [at(t0 + e)[0] - at(t0 - e)[0], at(t0 + e)[1] - at(t0 - e)[1]];
	const dl = Math.hypot(d[0], d[1]);
	const T = [d[0] / dl, d[1] / dl];
	const N = [T[1], -T[0]]; // tangent turned clockwise = outward for a counter-clockwise curve
	const L = 0.62;
	const P = S(p0);
	const Tend = S([p0[0] + L * T[0], p0[1] + L * T[1]]);
	const Nend = S([p0[0] + L * N[0], p0[1] + L * N[1]]);
	const q = 10; // right-angle mark
	const mark = [
		[P[0] + q * T[0], P[1] - q * T[1]],
		[P[0] + q * T[0] + q * N[0], P[1] - q * T[1] - q * N[1]],
		[P[0] + q * N[0], P[1] - q * N[1]]
	];
</script>

<Figure
	alt="A rounded region D bounded by a closed curve C with arrows going counter-clockwise. At one point on the right of the curve, a purple arrow T points along the curve in the direction of travel, and a red arrow n, at right angles to it, points out of the region."
	caption="Walking counter-clockwise, turn the tangent T a quarter turn clockwise and it points out of the region: that's n."
	width={440}
>
	<svg viewBox="50 20 390 290">
		<FigArrows {uid} />
		<polygon points={pts2(curve)} class="fill-blue blue" />
		{#each [0.15, 0.4, 0.65, 0.9] as f (f)}
			<line {...arrowAt(curve, f)} class="blue" stroke-width="2" marker-end="url(#{uid}-blue)" />
		{/each}
		<text x={ox - 10} y={oy + 8} text-anchor="middle" class="var" font-size="20">D</text>
		<text x={S(at(3.6))[0] - 14} y={S(at(3.6))[1] + 6} text-anchor="end" class="var blue">C</text>

		<polyline points={pts2(mark)} fill="none" class="muted" stroke-width="1.2" />
		<line x1={P[0]} y1={P[1]} x2={Tend[0]} y2={Tend[1]} class="purple" stroke-width="2.5" marker-end="url(#{uid}-purple)" />
		<line x1={P[0]} y1={P[1]} x2={Nend[0]} y2={Nend[1]} class="red" stroke-width="2.5" marker-end="url(#{uid}-red)" />
		<circle cx={P[0]} cy={P[1]} r="3.5" fill="#2b3445" stroke="none" />
		<text x={Tend[0] - 16} y={Tend[1] - 2} font-weight="bold" class="purple">T</text>
		<text x={Nend[0] + 8} y={Nend[1] + 5} font-weight="bold" class="red">n</text>
	</svg>
</Figure>
