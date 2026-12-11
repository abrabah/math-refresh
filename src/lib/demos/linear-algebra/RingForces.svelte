<!--
	@component
	Static diagram: two cables pull a ring with F1 = (300, 400) N and F2 = (−500, 100) N.
	The third force that holds it still is left as the question. Used by the vectors lesson.
-->
<script>
	import { Figure } from '#components';
	import SvgArrow from './SvgArrow.svelte';

	const k = 0.26; // px per newton
	const O = [230, 170];
	const tip = (/** @type {number} */ fx, /** @type {number} */ fy) => [O[0] + k * fx, O[1] - k * fy];
	const F1 = tip(300, 400);
	const F2 = tip(-500, 100);
</script>

<Figure
	alt="A ring at the centre. A red arrow F1 points up and to the right, labelled (300, 400) newtons. A blue arrow F2 points left and slightly up, labelled (−500, 100) newtons. A question mark sits below the ring for the unknown third force F3. Small axes show x to the right and y up."
	caption="Two cables pull the ring. Which third force makes the three add up to zero?"
	width={420}
>
	<svg viewBox="30 30 360 210">
		<SvgArrow from={O} to={F1} colour="red" />
		<SvgArrow from={O} to={F2} colour="blue" />
		<circle cx={O[0]} cy={O[1]} r="9" fill="none" class="ink" stroke-width="3" />

		<text x={F1[0]} y={F1[1] - 12} text-anchor="middle" class="red"><tspan class="var" style="font-weight:700">F</tspan>₁ = (300, 400)</text>
		<text x={F2[0]} y={F2[1] - 12} text-anchor="start" class="blue"><tspan class="var" style="font-weight:700">F</tspan>₂ = (−500, 100)</text>
		<text x={O[0] + 14} y={O[1] + 42} class="muted"><tspan class="var" style="font-weight:700">F</tspan>₃ = ?</text>

		<!-- axes key -->
		<SvgArrow from={[60, 220]} to={[95, 220]} colour="muted" width={1.3} head={7} />
		<SvgArrow from={[60, 220]} to={[60, 185]} colour="muted" width={1.3} head={7} />
		<text x="102" y="224" class="small muted">x</text>
		<text x="56" y="178" class="small muted">y</text>
		<text x="380" y="230" text-anchor="end" class="small muted">forces in N</text>
	</svg>
</Figure>
