<!--
	@component
	Static diagram for the robot-arm exercise: the arm from its base at the origin to the gripper
	at 4 + 2i, the same arm turned 60° anticlockwise about the base, and the circular path of the
	gripper between the two positions. The new position is left as "?".
-->
<script>
	import { Figure } from '#components';

	const u = 40; // px per metre
	const O = [70, 235];
	const a0 = Math.atan2(2, 4);
	const R = Math.sqrt(20) * u;
	const at = (/** @type {number} */ r, /** @type {number} */ ang) => [O[0] + r * Math.cos(ang), O[1] - r * Math.sin(ang)];
	const P1 = at(R, a0);
	const P2 = at(R, a0 + Math.PI / 3);
	const arcPath = (/** @type {number} */ r, /** @type {number} */ a, /** @type {number} */ b) => {
		const [x1, y1] = at(r, a);
		const [x2, y2] = at(r, b);
		return `M ${x1} ${y1} A ${r} ${r} 0 0 0 ${x2} ${y2}`;
	};
	const angLabel = at(70, a0 + Math.PI / 6);
</script>

<Figure
	alt="Axes in metres with the robot's base at the origin. A solid arm runs from the base to the gripper at 4 + 2i, marked by dashed guides at 4 on the real axis and 2 on the imaginary axis. A second, red arm of the same length is turned 60° anticlockwise, ending at a point marked with a question mark. A dotted arc shows the gripper's path between the two positions."
	caption="Rotating about the base keeps the arm's length and adds 60° to its angle."
	width={380}
>
	<svg viewBox="30 15 300 250">
		<defs>
			<marker id="robot-axis" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
			<marker id="robot-path" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#e05d5d" stroke="none" />
			</marker>
		</defs>

		<!-- axes -->
		<line x1="45" y1={O[1]} x2="310" y2={O[1]} class="muted" stroke-width="1.3" marker-end="url(#robot-axis)" />
		<line x1={O[0]} y1="255" x2={O[0]} y2="22" class="muted" stroke-width="1.3" marker-end="url(#robot-axis)" />
		<text x="314" y={O[1] + 5} class="small muted">Re</text>
		<text x={O[0] + 8} y="30" class="small muted">Im</text>

		<!-- guides to 4 + 2i -->
		<line x1={P1[0]} y1={P1[1]} x2={P1[0]} y2={O[1]} class="muted dash" stroke-width="1" />
		<line x1={P1[0]} y1={P1[1]} x2={O[0]} y2={P1[1]} class="muted dash" stroke-width="1" />
		<text x={P1[0]} y={O[1] + 18} text-anchor="middle" class="small muted">4</text>
		<text x={O[0] - 8} y={P1[1] + 4} text-anchor="end" class="small muted">2</text>

		<!-- gripper's path -->
		<path d={arcPath(R, a0 + 0.04, a0 + Math.PI / 3 - 0.05)} fill="none" class="red" stroke-width="1.4" stroke-dasharray="2 5" marker-end="url(#robot-path)" />

		<!-- angle -->
		<path d={arcPath(46, a0, a0 + Math.PI / 3)} fill="none" class="ink" stroke-width="1.4" />
		<text x={angLabel[0]} y={angLabel[1] + 5} text-anchor="middle">60°</text>

		<!-- arms -->
		<line x1={O[0]} y1={O[1]} x2={P1[0]} y2={P1[1]} class="blue" stroke-width="6" />
		<line x1={O[0]} y1={O[1]} x2={P2[0]} y2={P2[1]} class="red" stroke-width="6" stroke-opacity="0.75" />
		<circle cx={O[0]} cy={O[1]} r="8" fill="#f3e2b3" class="ink" />
		<circle cx={P1[0]} cy={P1[1]} r="5" fill="#3d7dd8" stroke="none" />
		<circle cx={P2[0]} cy={P2[1]} r="5" fill="#e05d5d" stroke="none" />
		<text x={P1[0] + 10} y={P1[1] + 5}>4 + 2<tspan class="var">i</tspan></text>
		<text x={P2[0] - 12} y={P2[1] + 6} text-anchor="end" class="red">?</text>
		<text x={O[0] + 12} y={O[1] + 18} class="small muted">base</text>
	</svg>
</Figure>
