<!--
	@component
	Static diagram for the running-shoes exercise: design A uses two separate groups of athletes,
	one run each; design B has every athlete run twice, once in each pair of shoes, in random order.
	Five figures stand for each group of 20. Used by the t-tests lesson.
-->
<script>
	import { Figure } from '#components';

	const OLD = '#3d7dd8';
	const NEW = '#f4a261';
	const headY = 62;
	const chip = 16;

	// design A: 5 athletes in old shoes, 5 others in new
	const aX = [30, 58, 86, 114, 142, 178, 206, 234, 262, 290].map((x) => x - 10);
	// design B: the same 5 athletes run twice, in random order
	const bX = [390, 425, 460, 495, 530];
	const order = [[OLD, NEW], [NEW, OLD], [NEW, OLD], [OLD, NEW], [NEW, OLD]];
	const person = (/** @type {number} */ x) => `M${x - 10},${headY + 24} Q${x},${headY + 4} ${x + 10},${headY + 24} Z`;
</script>

<Figure
	alt="Two study designs, with five figures standing for each group of 20 athletes. Design A: five athletes each run once in old shoes (blue), and five different athletes each run once in new shoes (orange). Design B: five athletes each run twice, once in each pair of shoes; for some the old shoes come first, for others the new."
	caption="A compares different people; B compares each athlete with themselves."
	width={600}
>
	<svg viewBox="0 0 560 210">
		<!-- design A -->
		<text x={145} y={22} text-anchor="middle">A: 20 + 20 different athletes</text>
		{#each aX as x, i}
			<circle cx={x} cy={headY} r="7" fill="#8a94a6" stroke="none" />
			<path d={person(x)} fill="#8a94a6" stroke="none" />
			<rect x={x - chip / 2} y={headY + 34} width={chip} height={chip} rx="3" fill={i < 5 ? OLD : NEW} stroke="none" />
		{/each}
		<line x1={160} y1={headY - 14} x2={160} y2={headY + 56} class="muted" stroke-width="1.2" />

		<!-- divider -->
		<line x1={318} y1={10} x2={318} y2={160} class="muted" stroke-width="1" stroke-dasharray="3 4" />

		<!-- design B -->
		<text x={445} y={22} text-anchor="middle">B: the same 20, twice each</text>
		<text x={372} y={headY + 47} text-anchor="end" class="small muted">1st run</text>
		<text x={372} y={headY + 71} text-anchor="end" class="small muted">2nd run</text>
		{#each bX as x, i}
			<circle cx={x} cy={headY} r="7" fill="#8a94a6" stroke="none" />
			<path d={person(x)} fill="#8a94a6" stroke="none" />
			<rect x={x - chip / 2} y={headY + 34} width={chip} height={chip} rx="3" fill={order[i][0]} stroke="none" />
			<rect x={x - chip / 2} y={headY + 58} width={chip} height={chip} rx="3" fill={order[i][1]} stroke="none" />
		{/each}

		<!-- legend -->
		<rect x={170} y={180} width={chip} height={chip} rx="3" fill={OLD} stroke="none" />
		<text x={192} y={193}>old shoes</text>
		<rect x={300} y={180} width={chip} height={chip} rx="3" fill={NEW} stroke="none" />
		<text x={322} y={193}>new shoes</text>
	</svg>
</Figure>
