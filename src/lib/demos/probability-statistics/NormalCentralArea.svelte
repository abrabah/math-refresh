<!--
	@component
	Static diagram: the standard normal curve with the central area C between −z* and z* shaded,
	and the two tails. Used by the confidence intervals lesson.

	<NormalCentralArea level={95} z={1.96} />
-->
<script>
	import { Figure } from '#components';
	import { normalPdf } from './stats-inference.js';

	let { level = 95, z = 1.96 } = $props();

	const X = (/** @type {number} */ v) => 220 + v * 50;
	const Y0 = 200;
	const Y = (/** @type {number} */ p) => Y0 - p * 400;
	const curve = (/** @type {number} */ a, /** @type {number} */ b, n = 160) =>
		Array.from({ length: n + 1 }, (_, i) => {
			const v = a + ((b - a) * i) / n;
			return `${i ? 'L' : 'M'}${X(v).toFixed(1)},${Y(normalPdf(v)).toFixed(1)}`;
		}).join(' ');
	const area = (/** @type {number} */ a, /** @type {number} */ b) => `${curve(a, b)} L${X(b)},${Y0} L${X(a)},${Y0} Z`;
	const tail = $derived(+((100 - level) / 2).toFixed(2));
</script>

<Figure
	alt="A standard normal curve. The area between minus z star and z star, equal to {z}, is shaded blue and labelled C = {level}%. Each tail beyond plus or minus {z} is shaded red and labelled {tail}%."
	caption="z* is chosen so that the middle of the curve holds exactly C of the area."
	width={480}
>
	<svg viewBox="0 20 440 230">
		<path d={area(-z, z)} class="fill-blue" stroke="none" />
		<path d={area(-4, -z)} class="fill-red" stroke="none" />
		<path d={area(z, 4)} class="fill-red" stroke="none" />
		<path d={curve(-4, 4)} fill="none" class="ink" />
		<line x1={X(-z)} y1={Y0} x2={X(-z)} y2={Y(normalPdf(z))} class="blue" stroke-width="1.5" />
		<line x1={X(z)} y1={Y0} x2={X(z)} y2={Y(normalPdf(z))} class="blue" stroke-width="1.5" />

		<line x1={X(-4.2)} y1={Y0} x2={X(4.2)} y2={Y0} class="muted" stroke-width="1.5" />
		<line x1={X(0)} y1={Y0} x2={X(0)} y2={Y0 + 5} class="muted" stroke-width="1.2" />
		<text x={X(0)} y={Y0 + 21} text-anchor="middle" class="small muted">0</text>

		<text x={X(0)} y={Y0 - 50} text-anchor="middle" class="blue"><tspan class="var">C</tspan> = {level}%</text>
		<text x={X(-z) - 30} y={Y0 - 22} text-anchor="end" class="small red">{tail}%</text>
		<text x={X(z) + 30} y={Y0 - 22} class="small red">{tail}%</text>
		<line x1={X(-z) - 28} y1={Y0 - 18} x2={X(-z - 0.4)} y2={Y0 - 6} class="red" stroke-width="1" />
		<line x1={X(z) + 28} y1={Y0 - 18} x2={X(z + 0.4)} y2={Y0 - 6} class="red" stroke-width="1" />

		<text x={X(-z)} y={Y0 + 22} text-anchor="middle">−<tspan class="var">z</tspan>* = −{z}</text>
		<text x={X(z)} y={Y0 + 22} text-anchor="middle"><tspan class="var">z</tspan>* = {z}</text>
	</svg>
</Figure>
