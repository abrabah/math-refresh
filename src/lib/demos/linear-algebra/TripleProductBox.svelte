<!--
	@component
	Static diagram: the parallelepiped on u, v, w. The base is the parallelogram of v and w,
	v × w stands perpendicular to it, and the height of u above the base is dashed.
	Used by the cross product lesson.
-->
<script>
	import { Figure } from '#components';
	import SvgArrow from './SvgArrow.svelte';

	// oblique projection: x right, y back (up-right on screen), z up
	const S = 55;
	const k = 0.7;
	const c = Math.cos((35 * Math.PI) / 180);
	const s = Math.sin((35 * Math.PI) / 180);
	const P = (/** @type {number[]} */ [x, y, z]) => [70 + S * x + S * k * y * c, 240 - S * z - S * k * y * s];
	const add = (/** @type {number[]} */ a, /** @type {number[]} */ b) => a.map((ai, i) => ai + b[i]);

	const o = [0, 0, 0];
	const v = [3, 0, 0];
	const w = [0.6, 2.5, 0];
	const u = [1, 0.8, 2.2];
	const base = [o, v, add(v, w), w];
	const top = base.map((p) => add(p, u));
	const pts = (/** @type {number[][]} */ ps) => ps.map((p) => P(p).join(',')).join(' ');
	const foot = [u[0], u[1], 0];
	const n = [0, 0, 2.7]; // drawn v × w
</script>

<Figure
	alt="A slanted box. Its base is the parallelogram spanned by v and w, shaded. A green arrow v cross w stands straight up from the base corner. The edge u rises at a slant from the same corner, and a dashed vertical line drops from the tip of u to the base, marking the height."
	caption="v × w carries the base area and points straight up; dotting it with u picks out the height."
	width={420}
>
	<svg viewBox="30 50 370 225">
		<polygon points={pts(base)} class="fill-blue blue" stroke-width="1.2" />
		<polygon points={pts(top)} fill="none" class="muted" stroke-width="1.3" />
		{#each base as p, i (i)}
			{#if i > 0}<line x1={P(p)[0]} y1={P(p)[1]} x2={P(top[i])[0]} y2={P(top[i])[1]} class="muted" stroke-width="1.3" />{/if}
		{/each}

		<line x1={P(add(u, o))[0]} y1={P(u)[1]} x2={P(foot)[0]} y2={P(foot)[1]} class="ink dash" />
		<circle cx={P(foot)[0]} cy={P(foot)[1]} r="3" />
		<text x={P(foot)[0] + 8} y={P(u)[1] + 30} class="small">height</text>

		<SvgArrow from={P(o)} to={P(v)} colour="blue" />
		<SvgArrow from={P(o)} to={P(w)} colour="blue" />
		<SvgArrow from={P(o)} to={P(u)} colour="red" />
		<SvgArrow from={P(o)} to={P(n)} colour="green" />

		<text x={P([1.5, 0, 0])[0]} y={P(o)[1] + 22} text-anchor="middle" class="var blue" style="font-weight:700">v</text>
		<text x={P(w)[0] + 6} y={P(w)[1] + 18} text-anchor="start" class="var blue" style="font-weight:700">w</text>
		<text x={P(u)[0] - 12} y={P(u)[1] + 2} text-anchor="end" class="var red" style="font-weight:700">u</text>
		<text x={P(n)[0] - 10} y={P(n)[1] + 8} text-anchor="end" class="green"><tspan class="var" style="font-weight:700">v</tspan> × <tspan class="var" style="font-weight:700">w</tspan></text>
	</svg>
</Figure>
