<!--
	@component
	Static diagram: a sled pulled 8 m across flat snow by a rope at 30° to the ground with
	tension 50 N. Used by the dot product lesson (exercise dot-work).
-->
<script>
	import { Figure } from '#components';
	import SvgArrow from './SvgArrow.svelte';

	const deg = Math.PI / 180;
	const ground = 170;
	const hitch = [190, 148]; // where the rope meets the sled
	const len = 150;
	const end = [hitch[0] + len * Math.cos(30 * deg), hitch[1] - len * Math.sin(30 * deg)];
	const r = 52;
	const a2 = [hitch[0] + r * Math.cos(30 * deg), hitch[1] - r * Math.sin(30 * deg)];
</script>

<Figure
	alt="A sled on flat snow. A rope leaves the front of the sled at 30 degrees above the horizontal, with an arrow showing a tension of 50 newtons. Below the ground line, a green arrow shows the sled's displacement of 8 metres forward."
	caption="The rope pulls at 30° to the ground; the sled moves along the ground."
	width={460}
>
	<svg viewBox="20 40 400 190">
		<line x1="30" y1={ground} x2="410" y2={ground} class="muted" stroke-width="1.5" />
		{#each [50, 90, 130, 170, 210, 250, 290, 330, 370] as x (x)}
			<line x1={x} y1={ground + 2} x2={x - 8} y2={ground + 10} class="muted" stroke-width="1" />
		{/each}

		<!-- sled: load box and a runner curling up at the front -->
		<rect x="80" y="122" width="100" height="30" rx="4" class="fill-blue ink" stroke-width="1.5" />
		<path d="M70,{ground - 4} L180,{ground - 4} Q196,{ground - 4} 194,{ground - 22}" fill="none" class="ink" stroke-width="2.5" />
		<line x1="95" y1="152" x2="95" y2={ground - 4} class="ink" stroke-width="2" />
		<line x1="165" y1="152" x2="165" y2={ground - 4} class="ink" stroke-width="2" />

		<!-- rope and tension -->
		<line x1={hitch[0]} y1={hitch[1]} x2={hitch[0] + 120} y2={hitch[1]} class="muted dash" />
		<path d="M{hitch[0] + r},{hitch[1]} A{r},{r} 0 0 0 {a2[0]},{a2[1]}" fill="none" class="ink" stroke-width="1.3" />
		<text x={hitch[0] + r + 14} y={hitch[1] - 6} class="small">30°</text>
		<SvgArrow from={hitch} to={end} colour="red" />
		<text x={end[0] + 8} y={end[1] + 4} class="red">50 N</text>

		<!-- displacement -->
		<SvgArrow from={[80, ground + 32]} to={[330, ground + 32]} colour="green" />
		<text x="205" y={ground + 54} text-anchor="middle" class="green">8 m</text>
	</svg>
</Figure>
