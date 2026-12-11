<!--
	@component
	Static diagram: an angle of one radian at the centre of a circle of radius r,
	cutting off an arc of length r. Used in the right-triangle trigonometry lesson.
-->
<script>
	import { Figure } from '#components';

	const cx = 150;
	const cy = 170;
	const R = 130;
	const t = 1; // one radian
	/** point on the circle at angle a, radius r (maths orientation, y up) */
	const pt = (/** @type {number} */ a, r = R) => [cx + r * Math.cos(a), cy - r * Math.sin(a)];
	const end = pt(t);
	const arc = (/** @type {number} */ r) => {
		const [x1, y1] = pt(0, r);
		const [x2, y2] = pt(t, r);
		return `M${x1},${y1} A${r},${r} 0 0 0 ${x2},${y2}`;
	};
	const arcLabel = pt(t / 2, R + 18);
	const angleLabel = pt(t / 2, 48);
	// the slanted radius' label, pushed off the line on its upper-left side
	const mid = pt(t, R / 2);
	const slantLabel = [mid[0] - 16 * Math.sin(t), mid[1] - 16 * Math.cos(t)];
</script>

<Figure
	alt="A circle with centre O and radius r. Two radii make an angle of one radian at the centre; the arc between them, highlighted, has length r, the same as the radius."
	caption="One radian: the arc it cuts off is exactly as long as the radius."
	width={340}
>
	<svg viewBox="10 25 320 290">
		<circle {cx} {cy} r={R} fill="none" class="muted" stroke-width="1.2" />
		<path d="{arc(R)} L{cx},{cy} Z" class="fill-gold" stroke="none" />
		<line x1={cx} y1={cy} x2={cx + R} y2={cy} class="ink" />
		<line x1={cx} y1={cy} x2={end[0]} y2={end[1]} class="ink" />
		<path d={arc(R)} fill="none" class="red" stroke-width="4" />
		<path d={arc(26)} fill="none" class="gold" stroke-width="1.5" />
		<circle {cx} {cy} r="3" />

		<text x={cx - 8} y={cy + 20} text-anchor="middle" class="var">O</text>
		<text x={cx + R / 2} y={cy + 22} text-anchor="middle" class="var">r</text>
		<text x={slantLabel[0]} y={slantLabel[1] + 5} text-anchor="middle" class="var">r</text>
		<text x={arcLabel[0] + 4} y={arcLabel[1] + 6} class="var red">r</text>
		<text x={angleLabel[0]} y={angleLabel[1] + 5} text-anchor="start" class="small gold">1 rad</text>
	</svg>
</Figure>
