<!--
	@component
	Static diagram: a battery, a lamp and two switches A and B, wired in series (left) and in
	parallel (right). Used in the logic-gates lesson.
-->
<script>
	import { Figure } from '#components';

	// one circuit loop: battery on the left side, lamp on the right side, switches on the top wire
	const L = 40; // loop left (relative to the panel)
	const R = 220; // loop right
	const T = 50; // top wire
	const B = 165; // bottom wire
	const M = (T + B) / 2;

	/** An open switch: a lever hinged at (x, y), lifted off the contact at (x + len, y). */
	const switchPath = (/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ len) => `M ${x} ${y} L ${x + len - 3} ${y - 17}`;
</script>

{#snippet frame(/** @type {number} */ ox)}
	<!-- left side with the battery -->
	<path d="M {ox + L} {T} V {M - 8} M {ox + L} {M + 8} V {B} H {ox + R} V {M + 14} M {ox + R} {M - 14} V {T}" fill="none" class="ink" />
	<line x1={ox + L - 14} y1={M - 8} x2={ox + L + 14} y2={M - 8} class="ink" stroke-width="2.5" />
	<line x1={ox + L - 7} y1={M + 8} x2={ox + L + 7} y2={M + 8} class="ink" stroke-width="4" />
	<!-- the lamp -->
	<circle cx={ox + R} cy={M} r="14" fill="#fff" class="ink" />
	<path d="M {ox + R - 10} {M - 10} L {ox + R + 10} {M + 10} M {ox + R + 10} {M - 10} L {ox + R - 10} {M + 10}" class="ink" stroke-width="1.5" />
	<text x={ox + R + 20} y={M + 5} class="small muted">lamp</text>
{/snippet}

{#snippet sw(/** @type {number} */ x, /** @type {number} */ y, /** @type {string} */ name)}
	<path d={switchPath(x, y, 40)} fill="none" class="ink" />
	<circle cx={x} cy={y} r="3.5" fill="#fff" class="ink" stroke-width="1.5" />
	<circle cx={x + 40} cy={y} r="3.5" fill="#fff" class="ink" stroke-width="1.5" />
	<text x={x + 20} y={y - 20} text-anchor="middle" class="var">{name}</text>
{/snippet}

<Figure
	alt="Two circuits, each a battery, a lamp and two open switches A and B. Left: the switches one after the other on the same wire (series); the lamp lights only if A and B are both closed. Right: the switches on two side-by-side branches (parallel); the lamp lights if either is closed."
	caption="Series is AND: current needs both switches closed. Parallel is OR: either path will do."
	width={560}
>
	<svg viewBox="0 0 560 215">
		<!-- series -->
		{@render frame(0)}
		<path d="M {L} {T} H 75 M 115 {T} H 145 M 185 {T} H {R}" fill="none" class="ink" />
		{@render sw(75, T, 'A')}
		{@render sw(145, T, 'B')}
		<text x="130" y="203" text-anchor="middle" class="muted">series: <tspan class="var">A</tspan> · <tspan class="var">B</tspan></text>

		<!-- parallel -->
		{@render frame(300)}
		<path d="M 340 {T} H 410 M 450 {T} H 520 M 370 {T} V 100 H 410 M 450 100 H 490 V {T}" fill="none" class="ink" />
		{@render sw(410, T, 'A')}
		{@render sw(410, 100, 'B')}
		<circle cx="370" cy={T} r="3.5" class="ink" />
		<circle cx="490" cy={T} r="3.5" class="ink" />
		<text x="430" y="203" text-anchor="middle" class="muted">parallel: <tspan class="var">A</tspan> + <tspan class="var">B</tspan></text>
	</svg>
</Figure>
