<!--
	@component
	Static diagram: one Newton step. The tangent at (xₙ, f(xₙ)) meets the x-axis at xₙ₊₁,
	which is much closer to the root x* than xₙ was. Drawn for f(x) = x² − 2 from xₙ = 2.6.
-->
<script>
	import { Figure } from '#components';

	const f = (/** @type {number} */ x) => x * x - 2;
	const X = (/** @type {number} */ x) => 60 + (x - 1) * 250;
	const Y = (/** @type {number} */ y) => 210 - y * 36;
	const xn = 2.6;
	const fn = f(xn);
	const x1 = xn - fn / (2 * xn);
	const r = Math.SQRT2;
	const curve = Array.from({ length: 61 }, (_, i) => 0.9 + (i / 60) * 1.95)
		.map((x) => `${X(x).toFixed(1)},${Y(f(x)).toFixed(1)}`)
		.join(' ');
	// tangent from a bit beyond xn down to a bit past x1
	const t = (/** @type {number} */ x) => fn + 2 * xn * (x - xn);
	const ta = x1 - 0.12;
	const tb = xn + 0.12;
</script>

<Figure
	alt="Graph of a rising convex curve crossing the x-axis at the root x star. At the point x sub n, far to the right, a dashed vertical line rises to the curve at height f of x sub n. The tangent line there, in red, slopes down to the x-axis and meets it at x sub n plus 1, much closer to the root than x sub n."
	caption="Newton replaces the curve by its tangent at xₙ and jumps to where the tangent crosses zero."
	width={520}
>
	<svg viewBox="20 10 520 250">
		<line x1={X(0.85)} y1={Y(0)} x2={X(2.95)} y2={Y(0)} class="muted" stroke-width="1.2" />
		<polyline points={curve} fill="none" class="blue" />
		<text x={X(2.15)} y={Y(f(2.15)) - 12} text-anchor="end" class="blue"><tspan class="var">y</tspan> = <tspan class="var">f</tspan>(<tspan class="var">x</tspan>)</text>

		<!-- tangent -->
		<line x1={X(ta)} y1={Y(t(ta))} x2={X(tb)} y2={Y(t(tb))} class="red" />
		<text x={X(1.95)} y={Y(t(1.95)) + 28} class="red">slope <tspan class="var">f</tspan> ′(<tspan class="var">x</tspan>ₙ)</text>

		<!-- the point and its height -->
		<line x1={X(xn)} y1={Y(0)} x2={X(xn)} y2={Y(fn)} class="muted dash" />
		<circle cx={X(xn)} cy={Y(fn)} r="4.5" class="ink" fill="#2b3445" />
		<text x={X(xn) + 8} y={Y(fn / 2) + 5}><tspan class="var">f</tspan>(<tspan class="var">x</tspan>ₙ)</text>

		<!-- axis points -->
		<circle cx={X(x1)} cy={Y(0)} r="4.5" class="red" fill="#e05d5d" />
		<circle cx={X(r)} cy={Y(0)} r="4" class="green" fill="#2a9d8f" />
		<text x={X(xn)} y={Y(0) + 24} text-anchor="middle"><tspan class="var">x</tspan>ₙ</text>
		<text x={X(x1) + 4} y={Y(0) + 24} text-anchor="middle" class="red"><tspan class="var">x</tspan>ₙ₊₁</text>
		<text x={X(r) - 10} y={Y(0) - 10} text-anchor="middle" class="green"><tspan class="var">x</tspan>*</text>
	</svg>
</Figure>
