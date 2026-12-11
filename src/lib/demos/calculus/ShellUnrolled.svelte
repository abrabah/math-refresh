<!--
	@component
	Static diagram: a thin cylindrical shell (radius x, height f(x), thickness Δx) around the
	y-axis, and the same shell slit and flattened into a thin sheet 2πx long. Used by the volumes lesson.
-->
<script>
	import { Figure } from '#components';

	const k = 0.28; // ellipse flattening
	const cx = 120; // axis
	const r = 70; // shell radius
	const t = 9; // drawn thickness
	const yT = 70; // top rim
	const yB = 210; // bottom rim
	const h = yB - yT;
	// the flat sheet: same height, length 2πr drawn shorter (not to scale), oblique thickness
	const sx = 300;
	const L = 230;
	const d = 9; // drawn thickness offset
</script>

<Figure
	alt="Left: a thin cylindrical shell standing around the vertical y-axis, like a tin can with no ends. Its radius is x, its height is f(x) and its wall is Δx thick. Right: the same shell cut along a vertical line and flattened into a thin rectangular sheet, 2πx long, f(x) high and Δx thick."
	caption="Slit the shell down one side and unroll it: a thin sheet of volume about 2πx · f(x) · Δx."
	width={600}
>
	<svg viewBox="10 20 560 245">
		<defs>
			<marker id="shell-unroll-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
		</defs>

		<!-- the axis -->
		<line x1={cx} y1={yT - 40} x2={cx} y2={yB + 34} class="muted dash" />
		<text x={cx + 6} y={yT - 30} class="var muted">y</text>

		<!-- the shell: back of the bottom rim hidden, outer wall, top ring -->
		<path d="M{cx - r},{yB} A{r},{r * k} 0 0 1 {cx + r},{yB}" fill="none" class="red dash" />
		<path
			d="M{cx - r},{yT} L{cx - r},{yB} A{r},{r * k} 0 0 0 {cx + r},{yB} L{cx + r},{yT} A{r},{r * k} 0 0 1 {cx - r},{yT} Z"
			class="fill-red red"
		/>
		<ellipse {cx} cy={yT} rx={r} ry={r * k} fill="#f6d5d5" class="red" />
		<ellipse {cx} cy={yT} rx={r - t} ry={(r - t) * k} fill="#fff" class="red" stroke-width="1.5" />
		<!-- slit -->
		<line x1={cx - 40} y1={yT + r * k * 0.82} x2={cx - 40} y2={yB + r * k * 0.82} class="ink dash" />
		<text x={cx - 44} y={yT + r * k + 22} text-anchor="end" class="small muted">slit</text>

		<!-- labels on the shell -->
		<line x1={cx} y1={yB} x2={cx + r} y2={yB} class="ink" stroke-width="1.3" />
		<circle {cx} cy={yB} r="2.5" class="ink" stroke="none" />
		<text x={cx + r / 2 + 6} y={yB - 7} text-anchor="middle" class="var">x</text>
		<line x1={cx - r - 16} y1={yT} x2={cx - r - 16} y2={yB} class="muted" stroke-width="1.2" marker-start="url(#shell-unroll-arr)" marker-end="url(#shell-unroll-arr)" />
		<text x={cx - r - 22} y={(yT + yB) / 2 + 5} text-anchor="end"><tspan class="var">f</tspan>(<tspan class="var">x</tspan>)</text>
		<text x={cx + r + 6} y={yT - 4} class="small red">Δ<tspan class="var">x</tspan></text>

		<!-- unroll arrow -->
		<line x1={cx + r + 24} y1={(yT + yB) / 2} x2={sx - 22} y2={(yT + yB) / 2} class="muted" stroke-width="1.5" marker-end="url(#shell-unroll-arr)" />
		<text x={(cx + r + sx) / 2} y={(yT + yB) / 2 - 10} text-anchor="middle" class="small muted">unroll</text>

		<!-- the flat sheet, with a sliver of thickness on top and on the right -->
		<polygon points="{sx},{yT} {sx + d},{yT - d} {sx + L + d},{yT - d} {sx + L},{yT}" fill="#f1c4c4" class="red" stroke-width="1.5" />
		<polygon points="{sx + L},{yT} {sx + L + d},{yT - d} {sx + L + d},{yB - d} {sx + L},{yB}" fill="#f1c4c4" class="red" stroke-width="1.5" />
		<rect x={sx} y={yT} width={L} height={h} class="fill-red red" />
		<line x1={sx} y1={yB + 20} x2={sx + L} y2={yB + 20} class="muted" stroke-width="1.2" marker-start="url(#shell-unroll-arr)" marker-end="url(#shell-unroll-arr)" />
		<text x={sx + L / 2} y={yB + 40} text-anchor="middle">2π<tspan class="var">x</tspan></text>
		<text x={sx + L / 2} y={(yT + yB) / 2 + 5} text-anchor="middle"><tspan class="var">f</tspan>(<tspan class="var">x</tspan>)</text>
		<text x={sx + L + d + 6} y={yT - 2} class="small red">Δ<tspan class="var">x</tspan></text>
	</svg>
</Figure>
