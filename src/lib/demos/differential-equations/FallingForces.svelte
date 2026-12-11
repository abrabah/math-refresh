<!--
	@component
	Static free-body diagram: a falling body of mass m moving down at speed v, with its weight mg
	pulling down and the drag force pushing up. Down is the positive direction.
-->
<script>
	import { Figure } from '#components';

	const cx = 190;
	const cy = 140;
	const r = 30;
</script>

<Figure
	alt="A body of mass m falling downwards with velocity v. Its weight m g acts downwards and the drag force F drag acts upwards. Down is taken as positive."
	caption="Weight pulls down, drag pushes up, and drag grows with v until the two balance."
	width={360}
>
	<svg viewBox="0 0 320 270">
		<defs>
			<marker id="falling-forces-blue" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#3d7dd8" stroke="none" />
			</marker>
			<marker id="falling-forces-red" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#e05d5d" stroke="none" />
			</marker>
			<marker id="falling-forces-grey" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
		</defs>

		<!-- positive direction -->
		<line x1="90" y1="70" x2="90" y2="210" class="muted" stroke-width="1.5" marker-end="url(#falling-forces-grey)" />
		<text x="80" y="145" text-anchor="end" class="small muted">down is +</text>

		<!-- forces -->
		<line x1={cx} y1={cy - r} x2={cx} y2={cy - r - 85} class="red" stroke-width="3" marker-end="url(#falling-forces-red)" />
		<text x={cx + 12} y={cy - r - 62} class="red"><tspan class="var">F</tspan><tspan dy="4" font-size="12">drag</tspan></text>
		<line x1={cx} y1={cy + r} x2={cx} y2={cy + r + 85} class="blue" stroke-width="3" marker-end="url(#falling-forces-blue)" />
		<text x={cx + 12} y={cy + r + 70} class="blue"><tspan class="var">m</tspan><tspan class="var">g</tspan></text>

		<!-- the body -->
		<circle {cx} {cy} {r} class="fill-purple purple" />
		<text x={cx} y={cy + 6} text-anchor="middle" class="var">m</text>

		<!-- velocity -->
		<line x1={cx + 70} y1={cy - 30} x2={cx + 70} y2={cy + 35} class="muted" stroke-width="2" marker-end="url(#falling-forces-grey)" />
		<text x={cx + 82} y={cy + 8} class="var muted">v</text>
	</svg>
</Figure>
