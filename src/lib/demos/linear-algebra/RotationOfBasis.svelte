<!--
	@component
	Static diagram: rotating by θ moves e1 to (cos θ, sin θ) and e2 to (−sin θ, cos θ), both on
	the unit circle. Used by the linear transformations lesson.
-->
<script>
	import { Figure } from '#components';
	import SvgArrow from './SvgArrow.svelte';

	const th = (30 * Math.PI) / 180;
	const R = 140;
	const O = [200, 190];
	const at = (/** @type {number} */ a, /** @type {number} */ r = R) => [O[0] + r * Math.cos(a), O[1] - r * Math.sin(a)];
	const E1 = at(0);
	const E2 = at(Math.PI / 2);
	const F1 = at(th);
	const F2 = at(Math.PI / 2 + th);
	const arc = (/** @type {number} */ a, /** @type {number} */ b, /** @type {number} */ r) => {
		const p = at(a, r);
		const q = at(b, r);
		return `M${p[0]},${p[1]} A${r},${r} 0 0 0 ${q[0]},${q[1]}`;
	};
	const l1 = at(th / 2, 62);
	const l2 = at(Math.PI / 2 + th / 2, 62);
</script>

<Figure
	alt="Unit circle with axes. The basis vectors e1, pointing right, and e2, pointing up, are drawn faintly. Rotated by theta, e1 becomes a red arrow to the point (cos theta, sin theta), and e2 becomes a green arrow to the point (minus sin theta, cos theta). Both arrows turn through the same angle theta, marked at each."
	caption="Both basis vectors turn through θ, and their new tips are the columns of the rotation matrix."
	width={420}
>
	<svg viewBox="30 30 345 190">
		<line x1={O[0] - R - 20} y1={O[1]} x2={O[0] + R + 20} y2={O[1]} class="muted" stroke-width="1.2" />
		<line x1={O[0]} y1={O[1] + 15} x2={O[0]} y2={O[1] - R - 20} class="muted" stroke-width="1.2" />
		<path d={arc(0, Math.PI, R)} fill="none" class="muted dash" />

		<SvgArrow from={O} to={E1} colour="muted" width={1.8} head={10} />
		<SvgArrow from={O} to={E2} colour="muted" width={1.8} head={10} />
		<text x={E1[0] + 6} y={E1[1] + 20} class="muted"><tspan class="var" style="font-weight:700">e</tspan>₁</text>
		<text x={E2[0] + 12} y={E2[1] + 18} class="muted"><tspan class="var" style="font-weight:700">e</tspan>₂</text>

		<path d={arc(0, th, 50)} fill="none" class="ink" stroke-width="1.3" />
		<path d={arc(Math.PI / 2, Math.PI / 2 + th, 50)} fill="none" class="ink" stroke-width="1.3" />
		<text x={l1[0]} y={l1[1] + 6} text-anchor="middle" class="var">θ</text>
		<text x={l2[0]} y={l2[1] + 6} text-anchor="middle" class="var">θ</text>

		<SvgArrow from={O} to={F1} colour="red" />
		<SvgArrow from={O} to={F2} colour="green" />
		<text x={F1[0] + 8} y={F1[1] - 4} class="red">(cos <tspan class="var">θ</tspan>, sin <tspan class="var">θ</tspan>)</text>
		<text x={F2[0] - 8} y={F2[1] - 8} text-anchor="end" class="green">(−sin <tspan class="var">θ</tspan>, cos <tspan class="var">θ</tspan>)</text>
	</svg>
</Figure>
