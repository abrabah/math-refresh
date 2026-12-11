<!--
	@component
	Static diagram: the surface made by spinning y = f(x) round the x-axis, with one thin band
	(red): radius f(x), slant width ds along the curve, width dx along the axis.
	Used by the arc length and surface area lesson.
-->
<script>
	import { Figure } from '#components';
	import { frame, graph } from './figurePlot.js';

	const g = (/** @type {number} */ x) => 0.75 + 0.42 * x - 0.055 * x * x;
	const f = frame(-0.5, 1.9, 65, 20, 20);
	const k = 0.3; // ellipse flattening (circles seen nearly edge-on)
	const a = 0;
	const b = 4.6;
	const x1 = 2.3;
	const x2 = 3.0;
	/** right (visible) half of the circle at x, from top to bottom */
	const half = (/** @type {number} */ x) => `A${k * g(x) * f.s},${g(x) * f.s} 0 0 1 ${f.X(x)},${f.Y(-g(x))}`;
	const band = `M${f.X(x1)},${f.Y(g(x1))} L${f.X(x2)},${f.Y(g(x2))} ${half(x2)} L${f.X(x1)},${f.Y(-g(x1))} A${k * g(x1) * f.s},${g(x1) * f.s} 0 0 0 ${f.X(x1)},${f.Y(g(x1))} Z`;
</script>

<Figure
	alt="A vase-shaped surface lying along the horizontal x-axis, made by spinning the curve y = f(x) round the axis. One thin red band goes round it. The band's radius is f(x), its width measured along the slanted curve is ds, and its width along the axis is dx, which is shorter."
	caption="Unrolled, the band is a ribbon 2πf(x) long and ds wide. Where the curve slopes, ds is longer than dx."
	width={520}
>
	<svg viewBox="0 10 440 290">
		<defs>
			<marker id="surf-band-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
		</defs>

		<!-- surface outline -->
		<path d="{graph(g, a, b, f)} {half(b)} L{f.X(b)},{f.Y(-g(b))} {graph((x) => -g(x), b, a, f).replace('M', 'L')} Z" class="fill-blue" stroke="none" />
		<path d={graph(g, a, b, f)} fill="none" class="blue" />
		<path d={graph((x) => -g(x), a, b, f)} fill="none" class="blue" />
		<ellipse cx={f.X(a)} cy={f.Y(0)} rx={k * g(a) * f.s} ry={g(a) * f.s} fill="none" class="blue" />
		<ellipse cx={f.X(b)} cy={f.Y(0)} rx={k * g(b) * f.s} ry={g(b) * f.s} fill="#dfe9f8" class="blue" />
		{#each [0.8, 1.6, 3.8] as x}
			<path d="M{f.X(x)},{f.Y(g(x))} {half(x)}" fill="none" class="muted" stroke-width="1" />
		{/each}

		<!-- axis -->
		<line x1={f.X(-0.4)} y1={f.Y(0)} x2={f.X(5.6)} y2={f.Y(0)} class="ink dash" />
		<text x={f.X(5.6) - 4} y={f.Y(0) + 20} class="var muted">x</text>

		<!-- band -->
		<path d={band} fill="#f1c4c4" class="red" stroke-width="1.6" />
		<!-- radius -->
		<line x1={f.X(x1)} y1={f.Y(0)} x2={f.X(x1)} y2={f.Y(g(x1))} class="ink" stroke-width="1.3" />
		<text x={f.X(x1) - 8} y={f.Y(g(x1) / 2) + 5} text-anchor="end"><tspan class="var">f</tspan>(<tspan class="var">x</tspan>)</text>
		<!-- ds along the curve, dx along the axis -->
		<text x={f.X((x1 + x2) / 2) - 4} y={f.Y(g((x1 + x2) / 2)) - 10} text-anchor="middle" class="red"><tspan class="var">ds</tspan></text>
		<line x1={f.X(x1)} y1={f.Y(-g(x2)) + 22} x2={f.X(x2)} y2={f.Y(-g(x2)) + 22} class="muted" stroke-width="1.2" marker-start="url(#surf-band-arr)" marker-end="url(#surf-band-arr)" />
		<line x1={f.X(x1)} y1={f.Y(-g(x1)) + 4} x2={f.X(x1)} y2={f.Y(-g(x2)) + 28} class="muted" stroke-width="1" />
		<line x1={f.X(x2)} y1={f.Y(-g(x2)) + 4} x2={f.X(x2)} y2={f.Y(-g(x2)) + 28} class="muted" stroke-width="1" />
		<text x={f.X((x1 + x2) / 2)} y={f.Y(-g(x2)) + 42} text-anchor="middle" class="muted"><tspan class="var">dx</tspan></text>
		<text x={f.X(0.2)} y={f.Y(g(0.2)) - 26} class="blue"><tspan class="var">y</tspan> = <tspan class="var">f</tspan>(<tspan class="var">x</tspan>)</text>
	</svg>
</Figure>
