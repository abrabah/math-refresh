<!--
	@component
	Static diagram: a solid whose base is the disc x² + y² ≤ 4, with square cross-sections
	standing on chords perpendicular to the x-axis. One square (red) is highlighted at position x;
	a few more are drawn faintly. Oblique view: the squares are shown face-on, the x-axis recedes.
	Used by the volumes lesson.
-->
<script>
	import { Figure } from '#components';

	const R = 2;
	const s = 42; // px per unit
	const k = 0.75; // foreshortening of the receding x-axis
	const th = (40 * Math.PI) / 180;
	const ox = 150; // screen position of the origin
	const oy = 240;
	/** oblique projection of (x, y, z): y to the right, z up, x receding */
	const P = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ z) => [
		+(ox + s * y - k * s * x * Math.cos(th)).toFixed(1),
		+(oy - s * z + k * s * x * Math.sin(th)).toFixed(1)
	];
	const pts = (/** @type {number[][]} */ list) => list.map((p) => p.join(',')).join(' ');

	const disc = pts(Array.from({ length: 73 }, (_, i) => P(R * Math.cos((i * Math.PI) / 36), R * Math.sin((i * Math.PI) / 36), 0)));
	/** the square standing on the chord at x */
	const square = (/** @type {number} */ x) => {
		const c = Math.sqrt(R * R - x * x);
		return pts([P(x, -c, 0), P(x, c, 0), P(x, c, 2 * c), P(x, -c, 2 * c)]);
	};
	// x runs from the back (−2, top right) to the front (2, bottom left)
	const ghosts = [-1.5, -0.6];
	const x0 = 0.6;
	const c0 = Math.sqrt(R * R - x0 * x0);
</script>

<Figure
	alt="A disc of radius 2 lying flat, the base x² + y² ≤ 4, seen at an angle. Standing on it are squares perpendicular to the x-axis, each with its bottom edge across the disc from one side to the other. One square, at position x, is highlighted; the squares are tallest at the centre and shrink to nothing at the edges."
	caption="Each square's bottom edge spans the disc, so its side is the chord's length at that x."
	width={420}
>
	<svg viewBox="0 20 330 300">
		<defs>
			<marker id="sq-cs-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
		</defs>

		<polygon points={disc} class="fill-blue blue" stroke-width="1.5" />
		<!-- x-axis through the base -->
		<line x1={P(-2.9, 0, 0)[0]} y1={P(-2.9, 0, 0)[1]} x2={P(2.9, 0, 0)[0]} y2={P(2.9, 0, 0)[1]} class="muted" stroke-width="1.2" marker-end="url(#sq-cs-arr)" />
		<text x={P(2.9, 0, 0)[0] - 14} y={P(2.9, 0, 0)[1] + 4} class="var muted">x</text>

		{#each ghosts.filter((g) => g < x0) as g}
			<polygon points={square(g)} fill="none" class="muted" stroke-width="1" />
		{/each}
		<polygon points={square(x0)} class="fill-red red" />

		<!-- where the red square stands -->
		<circle cx={P(x0, 0, 0)[0]} cy={P(x0, 0, 0)[1]} r="3" class="red" stroke="none" fill="#e05d5d" />
		<text x={P(x0, -c0, 2 * c0)[0] - 6} y={P(x0, -c0, 2 * c0)[1] + 18} text-anchor="end" class="red">at <tspan class="var">x</tspan></text>
		<text x="300" y="282" text-anchor="end" class="small muted"><tspan class="var">x</tspan>² + <tspan class="var">y</tspan>² ≤ 4</text>
	</svg>
</Figure>
