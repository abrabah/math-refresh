<!--
	@component
	Static diagram: reflection in the line through the origin at 30°. e1 lands at 60° on
	(½, √3/2) and e2 at −30° on (√3/2, −½). Used by the linear transformations lesson.
-->
<script>
	import { Figure } from '#components';
	import SvgArrow from './SvgArrow.svelte';

	const alpha = 30;

	const R = 120;
	const O = [170, 165];
	const at = (/** @type {number} */ deg, /** @type {number} */ r = R) => [
		O[0] + r * Math.cos((deg * Math.PI) / 180),
		O[1] - r * Math.sin((deg * Math.PI) / 180)
	];
	const arc = (/** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ r) => {
		const p = at(a, r);
		const q = at(b, r);
		return `M${p[0]},${p[1]} A${r},${r} 0 0 ${b > a ? 0 : 1} ${q[0]},${q[1]}`;
	};
	const m1 = at(alpha, R + 40);
	const m0 = at(alpha + 180, 70);
	const F1 = at(2 * alpha);
	const F2 = at(2 * alpha - 90);
</script>

<Figure
	alt="Axes with a dashed mirror line through the origin at {alpha} degrees. The faint basis vector e1 points right and e2 points up. Reflected, e1 becomes a red arrow at {2 * alpha} degrees and e2 becomes a green arrow at {2 * alpha - 90} degrees. Arcs show that e1 and its image are both {alpha} degrees from the mirror."
	caption="Each vector lands as far past the mirror as it started before it."
	width={400}
>
	<svg viewBox="60 25 305 245">
		<line x1={O[0] - 95} y1={O[1]} x2={O[0] + 160} y2={O[1]} class="muted" stroke-width="1.2" />
		<line x1={O[0]} y1={O[1] + 95} x2={O[0]} y2={O[1] - 135} class="muted" stroke-width="1.2" />
		<line x1={m0[0]} y1={m0[1]} x2={m1[0]} y2={m1[1]} class="purple dash" stroke-width="2" />
		<text x={m1[0] + 4} y={m1[1] - 4} class="small purple">mirror</text>

		<path d={arc(0, alpha, 46)} fill="none" class="ink" stroke-width="1.3" />
		<path d={arc(alpha, 2 * alpha, 58)} fill="none" class="ink" stroke-width="1.3" />
		<text x={at(alpha / 2, 64)[0]} y={at(alpha / 2, 64)[1] + 5} text-anchor="middle" class="small">{alpha}°</text>
		<text x={at(1.5 * alpha, 76)[0]} y={at(1.5 * alpha, 76)[1] + 5} text-anchor="middle" class="small">{alpha}°</text>

		<SvgArrow from={O} to={at(0)} colour="muted" width={1.8} head={10} />
		<SvgArrow from={O} to={at(90)} colour="muted" width={1.8} head={10} />
		<text x={at(0)[0] + 6} y={at(0)[1] + 20} class="muted"><tspan class="var" style="font-weight:700">e</tspan>₁</text>
		<text x={at(90)[0] + 8} y={at(90)[1] + 4} class="muted"><tspan class="var" style="font-weight:700">e</tspan>₂</text>

		<SvgArrow from={O} to={F1} colour="red" />
		<SvgArrow from={O} to={F2} colour="green" />
		<text x={F1[0] + 8} y={F1[1] - 2} class="red">(½, √3/2)</text>
		<text x={F2[0] + 8} y={F2[1] + 14} class="green">(√3/2, −½)</text>
	</svg>
</Figure>
