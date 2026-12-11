<!--
	@component
	Static diagram: a block on a 30° ramp. Its weight W points straight down; the part of W
	along the slope (49 N) is what friction must hold back. Used by the dot product lesson.
-->
<script>
	import { Figure } from '#components';
	import SvgArrow from './SvgArrow.svelte';

	const deg = Math.PI / 180;
	const L = 340; // ramp base, px
	const B = [40, 250]; // bottom-left (right angle)
	const C = [B[0] + L, B[1]]; // bottom-right, the 30° corner
	const T = [B[0], B[1] - L * Math.tan(30 * deg)]; // top
	const t = [Math.cos(30 * deg), Math.sin(30 * deg)]; // down the slope (screen coords)
	const n = [Math.sin(30 * deg), -Math.cos(30 * deg)]; // out of the slope
	const along = (/** @type {number[]} */ p, /** @type {number} */ a, /** @type {number} */ b) => [
		p[0] + a * t[0] + b * n[0],
		p[1] + a * t[1] + b * n[1]
	];
	const s0 = 120; // where the block sits, px from the top
	const side = 44;
	const block = [along(T, s0, 0), along(T, s0 + side, 0), along(T, s0 + side, side), along(T, s0, side)];
	const G = along(T, s0 + side / 2, side / 2); // centre
	const w = 110; // drawn length of W (98 N)
	const Wtip = [G[0], G[1] + w];
	const Dtip = along(G, w / 2, 0); // 49 N along the slope
	const pts = (/** @type {number[][]} */ ps) => ps.map((p) => p.join(',')).join(' ');
	// 30° arc at the bottom-right corner
	const r = 46;
	const a1 = [C[0] - r, C[1]];
	const a2 = [C[0] - r * Math.cos(30 * deg), C[1] - r * Math.sin(30 * deg)];
</script>

<Figure
	alt="A ramp rising to the left at 30 degrees, with a square block resting on it. From the block's centre, a red arrow W of 98 newtons points straight down, and a blue arrow of 49 newtons points down along the slope. A dashed line joins the two arrow tips at a right angle to the slope."
	caption="Only the part of the weight along the slope tries to slide the block: 49 N of the 98 N."
	width={460}
>
	<svg viewBox="20 40 400 240">
		<polygon points={pts([B, C, T])} class="fill-gold muted" stroke-width="1.5" />
		<polyline points={pts([[B[0] + 14, B[1]], [B[0] + 14, B[1] - 14], [B[0], B[1] - 14]])} fill="none" class="muted" stroke-width="1.2" />
		<path d="M{a1[0]},{a1[1]} A{r},{r} 0 0 1 {a2[0]},{a2[1]}" fill="none" class="ink" stroke-width="1.3" />
		<text x={C[0] - r - 16} y={C[1] - 7} text-anchor="middle" class="small">30°</text>

		<polygon points={pts(block)} class="fill-blue ink" stroke-width="1.5" />

		<line x1={Dtip[0]} y1={Dtip[1]} x2={Wtip[0]} y2={Wtip[1]} class="muted dash" />
		<SvgArrow from={G} to={Wtip} colour="red" />
		<SvgArrow from={G} to={Dtip} colour="blue" />
		<circle cx={G[0]} cy={G[1]} r="3" />

		<text x={Wtip[0] - 10} y={Wtip[1] - 4} text-anchor="end" class="red"><tspan class="var" style="font-weight:700">W</tspan> = 98 N</text>
		<text x={Dtip[0] + 10} y={Dtip[1] - 6} class="blue">49 N</text>
	</svg>
</Figure>
