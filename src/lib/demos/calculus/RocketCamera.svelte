<!--
	@component
	Static diagram, drawn to scale: a camera 4 km from a launch pad, a rocket at height h above
	the pad, the line of sight and the angle of elevation θ. Used by the related rates lesson.

	<RocketCamera />
-->
<script>
	import { Figure } from '#components';

	let { base = '4 km', speed = '0.5 km/s' } = $props();
	const uid = $props.id();

	const C = { x: 60, y: 280 }; // camera
	const P = { x: 380, y: 280 }; // pad (4 units = 320 px)
	const T = { x: 380, y: 40 }; // rocket, 3 units = 240 px up
	const ang = Math.atan2(C.y - T.y, T.x - C.x); // θ
	const ar = 46; // angle arc radius
</script>

<Figure
	alt="A camera on the ground, {base} from a launch pad. A rocket rises vertically above the pad at height h, climbing at {speed}. The line of sight from the camera to the rocket makes the angle of elevation θ with the ground, and the ground, the rocket's path and the line of sight form a right triangle with the right angle at the pad."
	caption="The {base} leg is fixed. As h grows, the line of sight swings up and θ grows."
	width={480}
>
	<svg viewBox="0 0 470 330">
		<defs>
			<marker id="{uid}-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
			<marker id="{uid}-arr-red" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#e05d5d" stroke="none" />
			</marker>
		</defs>

		<!-- ground -->
		<line x1={20} y1={C.y} x2={440} y2={C.y} class="ink" />

		<!-- right triangle -->
		<line x1={P.x} y1={P.y} x2={T.x} y2={T.y} class="red dash" />
		<line x1={C.x} y1={C.y} x2={T.x} y2={T.y} class="blue" stroke-width="1.8" />
		<polyline points="{P.x - 12},{P.y} {P.x - 12},{P.y - 12} {P.x},{P.y - 12}" fill="none" class="muted" stroke-width="1.2" />

		<!-- angle of elevation -->
		<path d="M{C.x + ar},{C.y} A{ar},{ar} 0 0 0 {C.x + ar * Math.cos(ang)},{C.y - ar * Math.sin(ang)}" fill="none" class="blue" stroke-width="1.5" />
		<text x={C.x + ar + 8} y={C.y - 12} class="var blue">θ</text>

		<!-- camera -->
		<rect x={C.x - 14} y={C.y - 16} width="20" height="14" rx="2" class="ink" stroke="none" />
		<polygon points="{C.x + 6},{C.y - 12} {C.x + 14},{C.y - 16} {C.x + 14},{C.y - 2} {C.x + 6},{C.y - 6}" class="ink" stroke="none" />
		<text x={C.x - 4} y={C.y + 22} text-anchor="middle" class="small muted">camera</text>
		<text x={P.x} y={C.y + 22} text-anchor="middle" class="small muted">pad</text>

		<!-- rocket: nose, body, fins, centred on the sighted point -->
		<polygon points="{T.x - 6},{T.y - 14} {T.x},{T.y - 27} {T.x + 6},{T.y - 14}" fill="#7b61c9" stroke="none" />
		<rect x={T.x - 6} y={T.y - 14} width="12" height="34" fill="#e6e0f6" class="purple" stroke-width="1.5" />
		<polygon points="{T.x - 6},{T.y + 8} {T.x - 13},{T.y + 22} {T.x - 6},{T.y + 20}" fill="#7b61c9" stroke="none" />
		<polygon points="{T.x + 6},{T.y + 8} {T.x + 13},{T.y + 22} {T.x + 6},{T.y + 20}" fill="#7b61c9" stroke="none" />

		<!-- labels -->
		<text x={P.x + 12} y={(P.y + T.y) / 2 + 6} class="var red">h</text>
		<line x1={T.x + 28} y1={T.y + 34} x2={T.x + 28} y2={T.y - 10} class="red" stroke-width="2" marker-end="url(#{uid}-arr-red)" />
		<text x={T.x + 36} y={T.y + 17} class="red">{speed}</text>
		<line x1={C.x} y1={C.y + 36} x2={P.x} y2={C.y + 36} class="muted" stroke-width="1.2" marker-start="url(#{uid}-arr)" marker-end="url(#{uid}-arr)" />
		<text x={(C.x + P.x) / 2} y={C.y + 31} text-anchor="middle" class="muted">{base}</text>
	</svg>
</Figure>
