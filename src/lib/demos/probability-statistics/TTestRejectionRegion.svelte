<!--
	@component
	Static diagram: the t distribution with 9 df under H₀ for the battery example, with the
	one-sided 5% rejection region left of −1.833, the observed t = −2.58 and its p-value area.
	Used by the t-tests lesson.
-->
<script>
	import { Figure } from '#components';
	import { tPdf } from './stats-inference.js';

	const df = 9, crit = -1.833, tObs = -2.58;
	const X = (/** @type {number} */ v) => 220 + v * 50;
	const Y0 = 200;
	const Y = (/** @type {number} */ p) => Y0 - p * 420;
	const f = (/** @type {number} */ v) => tPdf(v, df);
	const curve = (/** @type {number} */ a, /** @type {number} */ b, n = 160) =>
		Array.from({ length: n + 1 }, (_, i) => {
			const v = a + ((b - a) * i) / n;
			return `${i ? 'L' : 'M'}${X(v).toFixed(1)},${Y(f(v)).toFixed(1)}`;
		}).join(' ');
	const area = (/** @type {number} */ a, /** @type {number} */ b) => `${curve(a, b)} L${X(b)},${Y0} L${X(a)},${Y0} Z`;
</script>

<Figure
	alt="The t distribution with 9 degrees of freedom, centred on 0. The region left of −1.833 is shaded red and labelled reject H0, 5% of the area. The observed t = −2.58 is marked with a blue line inside that region, and the smaller area left of it is shaded blue and labelled p ≈ 0.015."
	caption="The observed t lands inside the red rejection region, so its tail area p is below 5%."
	width={480}
>
	<svg viewBox="0 10 440 240">
		<path d={area(-4.2, crit)} class="fill-red" stroke="none" />
		<path d={area(-4.2, tObs)} fill="rgba(61, 125, 216, 0.45)" stroke="none" />
		<path d={curve(-4.2, 4.2)} fill="none" class="ink" />

		<line x1={X(-4.3)} y1={Y0} x2={X(4.3)} y2={Y0} class="muted" stroke-width="1.5" />
		<line x1={X(0)} y1={Y0} x2={X(0)} y2={Y0 + 5} class="muted" stroke-width="1.2" />
		<text x={X(0)} y={Y0 + 21} text-anchor="middle" class="small muted">0</text>

		<!-- critical value -->
		<line x1={X(crit)} y1={Y0} x2={X(crit)} y2={Y(f(crit))} class="red" stroke-width="1.5" />
		<line x1={X(crit)} y1={Y0} x2={X(crit)} y2={Y0 + 5} class="red" stroke-width="1.5" />
		<text x={X(crit)} y={Y0 + 21} text-anchor="middle" class="small red">−1.833</text>
		<text x={X(-3.1)} y={Y0 - 124} text-anchor="middle" class="red">reject H₀</text>
		<text x={X(-3.1)} y={Y0 - 106} text-anchor="middle" class="small red">(5% of the area)</text>

		<!-- observed t -->
		<line x1={X(tObs)} y1={Y0} x2={X(tObs)} y2={Y0 - 50} class="blue" stroke-width="2" />
		<text x={X(tObs) - 4} y={Y0 - 56} text-anchor="middle" class="blue"><tspan class="var">t</tspan> = −2.58</text>
		<line x1={X(-2.9)} y1={Y0 - 5} x2={X(-3.5)} y2={Y0 + 12} class="blue" stroke-width="1" />
		<text x={X(-3.5)} y={Y0 + 26} text-anchor="middle" class="small blue"><tspan class="var">p</tspan> ≈ 0.015</text>

		<text x={X(1.3)} y={Y(f(1.3)) - 12}>t₉ if H₀ is true</text>
	</svg>
</Figure>
