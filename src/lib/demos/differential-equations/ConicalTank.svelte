<!--
	@component
	Static diagram: a conical tank, point down, 2 m tall with a 1 m top radius. Water of depth h drains
	through a 1 cm² hole at the tip. The surface radius is drawn but deliberately not labelled: finding it
	is part of the exercise it illustrates.
-->
<script>
	import { Figure } from '#components';

	const s = 90; // px per metre
	const cx = 200;
	const apex = 260;
	const rim = apex - 2 * s; // top of the cone
	const R = 1 * s; // top radius
	const h = 1.2 * s; // drawn depth
	const surf = apex - h;
	const r = h / 2; // surface radius
	const ry = 12; // ellipse squash for the rim
	const rys = (ry * r) / R;
</script>

<Figure
	alt="A cone standing on its point, 2 metres tall with top radius 1 metre. Water fills it to depth h. Water leaves through a 1 square centimetre hole at the tip."
	caption="As the depth h falls, the water's surface shrinks too."
	width={460}
>
	<svg viewBox="40 20 400 300">
		<defs>
			<marker id="conical-tank-grey" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
			<marker id="conical-tank-blue" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#3d7dd8" stroke="none" />
			</marker>
			<marker id="conical-tank-red" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#e05d5d" stroke="none" />
			</marker>
		</defs>

		<!-- water -->
		<path d="M{cx - r},{surf} L{cx},{apex} L{cx + r},{surf} A{r},{rys} 0 0 1 {cx - r},{surf} Z" class="fill-blue" stroke="none" />
		<ellipse {cx} cy={surf} rx={r} ry={rys} class="fill-blue blue" stroke-width="1.5" />

		<!-- cone -->
		<ellipse {cx} cy={rim} rx={R} ry={ry} fill="none" class="ink" stroke-width="2" />
		<line x1={cx - R} y1={rim} x2={cx} y2={apex} class="ink" stroke-width="2" />
		<line x1={cx + R} y1={rim} x2={cx} y2={apex} class="ink" stroke-width="2" />
		<line x1={cx} y1={rim} x2={cx} y2={apex} class="muted dash" />

		<!-- top radius 1 m -->
		<line x1={cx} y1={rim} x2={cx + R} y2={rim} class="muted" stroke-width="1.2" />
		<text x={cx + R / 2} y={rim - ry - 8} text-anchor="middle" class="muted">1 m</text>

		<!-- height 2 m -->
		<line x1={cx + R + 40} y1={rim} x2={cx + R + 40} y2={apex} class="muted" stroke-width="1.2" marker-start="url(#conical-tank-grey)" marker-end="url(#conical-tank-grey)" />
		<line x1={cx + R + 8} y1={rim} x2={cx + R + 48} y2={rim} class="muted" stroke-width="1" />
		<line x1={cx + 8} y1={apex} x2={cx + R + 48} y2={apex} class="muted" stroke-width="1" />
		<text x={cx + R + 50} y={(rim + apex) / 2 + 5} class="muted">2 m</text>

		<!-- depth h -->
		<line x1={cx - R - 20} y1={surf} x2={cx - R - 20} y2={apex} class="red" stroke-width="1.5" marker-start="url(#conical-tank-red)" marker-end="url(#conical-tank-red)" />
		<line x1={cx - R - 28} y1={surf} x2={cx - r - 6} y2={surf} class="muted" stroke-width="1" />
		<line x1={cx - R - 28} y1={apex} x2={cx - 8} y2={apex} class="muted" stroke-width="1" />
		<text x={cx - R - 32} y={(surf + apex) / 2 + 6} text-anchor="end" class="var red">h</text>

		<!-- hole and outflow -->
		<line x1={cx} y1={apex + 4} x2={cx} y2={apex + 42} class="blue" stroke-width="2.5" marker-end="url(#conical-tank-blue)" />
		<text x={cx + 16} y={apex + 26}>1 cm² hole</text>
	</svg>
</Figure>
