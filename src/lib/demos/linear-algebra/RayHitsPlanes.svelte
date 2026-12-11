<!--
	@component
	Static diagram: a vertical cross-section through the ray (t, 2t, 10 − 2t) from a camera at
	(0, 0, 10). It meets the roof x + y + z = 12 at t = 2, before the floor z = 0 at t = 5.
	Used by the lines and planes lesson.
-->
<script>
	import { Figure } from '#components';

	// horizontal: distance along (1, 2), which is t·√5; vertical: z
	const r5 = Math.sqrt(5);
	const s = 22;
	const X = (/** @type {number} */ h) => 60 + s * h;
	const Z = (/** @type {number} */ z) => 300 - s * z;
	const at = (/** @type {number} */ t) => [X(t * r5), Z(10 - 2 * t)];
	const cam = at(0);
	const roof = at(2);
	const floor = at(5);
	const roofEnd = [X(4 * r5), Z(0)]; // the roof reaches z = 0 at x = 4, y = 8
</script>

<Figure
	alt="A vertical slice through the ray. The camera sits at height 10. The ray heads down and to the right. A sloping line, the roof x + y + z = 12, falls from height 12 to the floor. The ray meets the roof first, at t = 2, the point (2, 4, 6), drawn solid up to there; it would reach the floor z = 0 only at t = 5, the point (5, 10, 0), shown dashed."
	caption="Slice through the ray: it meets the roof at t = 2, long before the floor at t = 5."
	width={420}
>
	<svg viewBox="-20 20 380 310">
		<!-- z axis -->
		<line x1={X(0)} y1={Z(0)} x2={X(0)} y2={Z(13)} class="muted" stroke-width="1.2" />
		<text x={X(0) - 8} y={Z(12.6)} text-anchor="end" class="var muted">z</text>
		{#each [6, 10, 12] as z (z)}
			<line x1={X(0) - 4} y1={Z(z)} x2={X(0)} y2={Z(z)} class="muted" stroke-width="1.2" />
			<text x={X(0) - 8} y={Z(z) + 4} text-anchor="end" class="small muted">{z}</text>
		{/each}

		<line x1={X(0)} y1={Z(0)} x2={X(12.5)} y2={Z(0)} class="ink" stroke-width="2.5" />
		<text x={X(0.4)} y={Z(0) + 22} class="small">floor <tspan class="var">z</tspan> = 0</text>
		<line x1={X(0)} y1={Z(12)} x2={roofEnd[0]} y2={roofEnd[1]} class="purple" stroke-width="2.5" />
		<text x={X(2.4)} y={Z(11.2)} class="small purple">roof <tspan class="var">x</tspan> + <tspan class="var">y</tspan> + <tspan class="var">z</tspan> = 12</text>

		<line x1={cam[0]} y1={cam[1]} x2={roof[0]} y2={roof[1]} class="red" stroke-width="2.5" />
		<line x1={roof[0]} y1={roof[1]} x2={floor[0]} y2={floor[1]} class="red dash" />
		<circle cx={cam[0]} cy={cam[1]} r="5" />
		<text x={X(0) - 30} y={cam[1] + 4} text-anchor="end" class="small">camera</text>

		<circle cx={roof[0]} cy={roof[1]} r="4.5" class="red" fill="#e05d5d" />
		<text x={roof[0] + 12} y={roof[1] - 8} class="small"><tspan class="var">t</tspan> = 2: (2, 4, 6)</text>
		<circle cx={floor[0]} cy={floor[1]} r="4.5" fill="white" class="red" />
		<text x={floor[0]} y={floor[1] + 22} text-anchor="middle" class="small"><tspan class="var">t</tspan> = 5: (5, 10, 0)</text>
	</svg>
</Figure>
