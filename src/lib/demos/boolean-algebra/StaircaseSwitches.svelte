<!--
	@component
	Static diagram: a staircase light with a two-way switch at each end (P and Q). The two wires
	between the switches cross, so the lamp is on exactly when the switches are in different
	positions: P ⊕ Q. Drawn with P = 1, Q = 0, lamp on. Used in the propositional-logic lesson.
-->
<script>
	import { Figure } from '#components';

	const top = 70; // contacts marked 1
	const bot = 130; // contacts marked 0
	const mid = 100;
	const bottom = 185; // return wire
	const lamp = 145;
	const P = { hinge: 120, contact: 170 };
	const Q = { hinge: 350, contact: 300 };
</script>

<Figure
	alt="A battery, two two-way switches P and Q, and a lamp in one loop. Each switch has a contact marked 1 above and 0 below. Two wires run between the switches and cross on the way, joining P's 1 to Q's 0 and P's 0 to Q's 1. P is set to 1 and Q to 0, so current flows along one of the crossing wires and the lamp is lit."
	caption="Each switch picks one of the two crossing wires. The lamp is lit exactly when they pick the same wire, which happens when P and Q differ."
	width={480}
>
	<svg viewBox="0 0 480 215">
		<!-- supply loop: battery on the left, lamp on the right -->
		<path d="M {P.hinge} {mid} H 40 V {mid + 32} M 40 {mid + 48} V {bottom} H 430 V {lamp + 16} M 430 {lamp - 16} V {mid} H {Q.hinge}" fill="none" class="red" />
		<line x1="26" y1={mid + 32} x2="54" y2={mid + 32} class="ink" stroke-width="2.5" />
		<line x1="33" y1={mid + 48} x2="47" y2={mid + 48} class="ink" stroke-width="4" />

		<!-- the lamp, lit -->
		<circle cx="430" cy={lamp} r="16" class="fill-gold gold" />
		<path d="M 419 {lamp - 11} L 441 {lamp + 11} M 441 {lamp - 11} L 419 {lamp + 11}" class="gold" stroke-width="1.5" />
		<path d="M 450 {lamp - 20} l 7 -6 M 454 {lamp} h 10 M 450 {lamp + 20} l 7 6" class="gold" stroke-width="1.5" />

		<!-- the two wires between the switches: P's 1 goes to Q's 0 (carrying current), P's 0 to Q's 1 -->
		<path d="M {P.contact} {top} H 205 L 265 {bot} H {Q.contact}" fill="none" class="red" />
		<path d="M {P.contact} {bot} H 205 L 265 {top} H {Q.contact}" fill="none" class="muted" />

		<!-- the switch levers: P up (1), Q down (0) -->
		<line x1={P.hinge} y1={mid} x2={P.contact - 3} y2={top + 2} class="red" stroke-width="2.5" />
		<line x1={Q.hinge} y1={mid} x2={Q.contact + 3} y2={bot - 2} class="red" stroke-width="2.5" />
		{#each [P.contact, Q.contact] as x}
			{#each [top, bot] as y}
				<circle cx={x} cy={y} r="3.5" fill="#fff" class="ink" stroke-width="1.5" />
			{/each}
		{/each}
		<circle cx={P.hinge} cy={mid} r="3.5" fill="#fff" class="ink" stroke-width="1.5" />
		<circle cx={Q.hinge} cy={mid} r="3.5" fill="#fff" class="ink" stroke-width="1.5" />
		<text x={P.contact} y={top - 10} text-anchor="middle" class="small muted">1</text>
		<text x={P.contact} y={bot + 22} text-anchor="middle" class="small muted">0</text>
		<text x={Q.contact} y={top - 10} text-anchor="middle" class="small muted">1</text>
		<text x={Q.contact} y={bot + 22} text-anchor="middle" class="small muted">0</text>

		<text x={P.hinge + 10} y="32" text-anchor="middle"><tspan class="var">P</tspan> = 1</text>
		<text x={Q.hinge - 10} y="32" text-anchor="middle"><tspan class="var">Q</tspan> = 0</text>
		<text x="404" y={lamp + 5} text-anchor="end" class="small muted">lamp on</text>
	</svg>
</Figure>
