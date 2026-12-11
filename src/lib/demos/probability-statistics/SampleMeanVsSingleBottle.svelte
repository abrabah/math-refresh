<!--
	@component
	Static diagram: the distribution of one bottle, N(500, 6²), and of the average of 36 bottles,
	N(500, 1²), on the same axis, with 498 ml marked. Used by the LLN and CLT lesson.
-->
<script>
	import { Figure } from '#components';
	import { normalPdf, normalCdf } from './stats-inference.js';

	const lo = 482, hi = 518;
	const X = (/** @type {number} */ v) => 40 + (v - lo) * 10;
	const Y0 = 210;
	const Y = (/** @type {number} */ p) => Y0 - p * 430;
	const curve = (/** @type {(v: number) => number} */ f, /** @type {number} */ a, /** @type {number} */ b, n = 180) =>
		Array.from({ length: n + 1 }, (_, i) => {
			const v = a + ((b - a) * i) / n;
			return `${i ? 'L' : 'M'}${X(v).toFixed(1)},${Y(f(v)).toFixed(1)}`;
		}).join(' ');
	const area = (/** @type {(v: number) => number} */ f, /** @type {number} */ a, /** @type {number} */ b) =>
		`${curve(f, a, b)} L${X(b)},${Y0} L${X(a)},${Y0} Z`;

	const one = (/** @type {number} */ v) => normalPdf(v, 500, 6);
	const avg = (/** @type {number} */ v) => normalPdf(v, 500, 1);
	const pAvg = normalCdf(-2).toFixed(3);
	const ticks = [485, 490, 495, 500, 505, 510, 515];
</script>

<Figure
	alt="Two bell curves centred on 500 ml. A low, wide curve for one bottle, with standard deviation 6 ml, and a tall, narrow curve for the average of 36 bottles, with standard deviation 1 ml. A dashed line at 498 ml cuts through the middle of the wide curve but sits in the left tail of the narrow one, where a small red area of 0.023 is shaded."
	caption="498 ml is ordinary for one bottle but far out in the tail for an average of 36."
	width={500}
>
	<svg viewBox="20 20 400 240">
		<!-- the average of 36 -->
		<path d={area(avg, lo, 498)} class="fill-red" stroke="none" />
		<path d={curve(avg, lo, hi)} fill="none" class="green" />
		<!-- one bottle -->
		<path d={curve(one, lo, hi)} fill="none" class="blue" />

		<!-- axis -->
		<line x1={X(lo)} y1={Y0} x2={X(hi)} y2={Y0} class="muted" stroke-width="1.5" />
		{#each ticks as t}
			<line x1={X(t)} y1={Y0} x2={X(t)} y2={Y0 + 5} class="muted" stroke-width="1.2" />
			<text x={X(t)} y={Y0 + 21} text-anchor="middle" class="small muted">{t}</text>
		{/each}
		<text x={X(hi)} y={Y0 + 40} text-anchor="end" class="small muted">ml</text>

		<!-- 498 -->
		<line x1={X(498)} y1={Y0} x2={X(498)} y2={42} class="red dash" />
		<text x={X(498)} y={36} text-anchor="middle" class="red">498</text>
		<line x1={X(497.6)} y1={Y0 - 3} x2={X(494.5)} y2={Y0 - 38} class="red" stroke-width="1" />
		<text x={X(494.5)} y={Y0 - 43} text-anchor="middle" class="small red">{pAvg}</text>

		<!-- labels -->
		<text x={X(503)} y={70} class="green">average of 36: SD 1</text>
		<text x={X(506)} y={Y(one(506)) - 14} class="blue">one bottle: SD 6</text>
	</svg>
</Figure>
