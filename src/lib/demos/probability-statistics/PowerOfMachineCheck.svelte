<!--
	@component
	Static diagram: the one-sided machine check from the hypothesis testing lesson. The sampling
	distribution of x̄ if μ = 500 and if μ = 497.5 (SE 1 ml), the cut-off 498.355, the false-alarm
	area α under the first and the power under the second.
-->
<script>
	import { Figure } from '#components';
	import { normalPdf } from './stats-inference.js';

	const lo = 493, hi = 504, cut = 498.355;
	const X = (/** @type {number} */ v) => 30 + (v - lo) * 35;
	const Y0 = 200;
	const Y = (/** @type {number} */ p) => Y0 - p * 400;
	const curve = (/** @type {number} */ mu, /** @type {number} */ a, /** @type {number} */ b, n = 160) =>
		Array.from({ length: n + 1 }, (_, i) => {
			const v = a + ((b - a) * i) / n;
			return `${i ? 'L' : 'M'}${X(v).toFixed(1)},${Y(normalPdf(v, mu, 1)).toFixed(1)}`;
		}).join(' ');
	const area = (/** @type {number} */ mu, /** @type {number} */ a, /** @type {number} */ b) =>
		`${curve(mu, a, b)} L${X(b)},${Y0} L${X(a)},${Y0} Z`;
	const ticks = [494, 496, 497.5, 500, 502, 504];
</script>

<Figure
	alt="Two bell curves of the sample mean, each with standard error 1 ml: a solid one centred on 500, for a healthy machine, and a dashed blue one centred on 497.5, for a drifted machine. A vertical line at 498.355 marks the cut-off; to its left H0 is rejected. Under the dashed curve the area left of the cut-off is shaded blue, labelled power about 0.80. Under the solid curve the small area left of the cut-off is shaded red, labelled alpha = 0.05."
	caption="Same cut-off, two worlds: red is the false-alarm rate if μ = 500, blue the power if μ = 497.5."
	width={500}
>
	<svg viewBox="10 0 420 250">
		<defs>
			<marker id="power-machine-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#2b3445" stroke="none" />
			</marker>
		</defs>

		<path d={area(497.5, lo, cut)} class="fill-blue" stroke="none" />
		<path d={area(500, lo, cut)} fill="rgba(224, 93, 93, 0.45)" stroke="none" />
		<path d={curve(497.5, lo, hi)} fill="none" class="blue" stroke-dasharray="7 5" />
		<path d={curve(500, lo, hi)} fill="none" class="ink" />

		<!-- axis -->
		<line x1={X(lo)} y1={Y0} x2={X(hi)} y2={Y0} class="muted" stroke-width="1.5" />
		{#each ticks as t}
			<line x1={X(t)} y1={Y0} x2={X(t)} y2={Y0 + 5} class="muted" stroke-width="1.2" />
			<text x={X(t)} y={Y0 + 21} text-anchor="middle" class="small muted">{t}</text>
		{/each}
		<text x={X(hi)} y={Y0 + 40} text-anchor="end" class="small muted"><tspan class="var">x̄</tspan> (ml)</text>

		<!-- cut-off -->
		<line x1={X(cut)} y1={Y0} x2={X(cut)} y2={28} class="ink" stroke-width="1.5" />
		<text x={X(cut) + 6} y={22}>498.355</text>
		<line x1={X(cut) - 4} y1={22} x2={X(cut) - 70} y2={22} class="ink" stroke-width="1.3" marker-end="url(#power-machine-arrow)" />
		<text x={X(cut) - 78} y={27} text-anchor="end">reject H₀</text>

		<!-- curve labels -->
		<text x={X(497.5) - 46} y={62} text-anchor="end" class="blue">if <tspan class="var">μ</tspan> = 497.5</text>
		<text x={X(500) + 44} y={62}>if <tspan class="var">μ</tspan> = 500</text>

		<!-- areas -->
		<text x={X(497.0)} y={Y0 - 52} text-anchor="middle" class="blue">power</text>
		<text x={X(497.0)} y={Y0 - 34} text-anchor="middle" class="blue">≈ 0.80</text>
		<line x1={X(498.05)} y1={Y0 - 4} x2={X(498.75)} y2={Y0 + 26} class="red" stroke-width="1" />
		<text x={X(498.75)} y={Y0 + 42} text-anchor="middle" class="red"><tspan class="var">α</tspan> = 0.05</text>
	</svg>
</Figure>
