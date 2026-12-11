<!--
	@component
	Static diagram, drawn to scale: a 6 m lamp post, a 1.8 m person at distance x walking away,
	and the shadow s cast by the ray over their head. Used by the related rates lesson.

	<LampShadow />
-->
<script>
	import { Figure } from '#components';

	let { post = 6, person = 1.8, speed = '1.5 m/s' } = $props();
	const uid = $props.id();

	const u = 38; // px per metre
	const x0 = 70; // foot of the post
	const g = 290; // ground level
	const xm = 6.3; // drawn walker distance, m
	const sm = $derived((person * xm) / (post - person)); // similar triangles
	const P = { x: x0, y: g - post * u }; // lamp
	const W = $derived(x0 + xm * u); // walker's feet
	const T = $derived(W + sm * u); // shadow tip
	const head = g - person * u;
</script>

<Figure
	alt="A lamp post {post} m tall on level ground. A person {person} m tall stands a distance x from the post, walking away at {speed}. A straight ray from the lamp grazes the top of their head and hits the ground at the tip of their shadow, which has length s. The post with the ground, and the person with the ground, make two similar right triangles sharing the angle at the shadow's tip."
	caption="Two similar triangles: {post} m tall over x + s, and {person} m tall over s."
>
	<svg viewBox="0 30 {T + 50} 318">
		<defs>
			<marker id="{uid}-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
			<marker id="{uid}-arr-red" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#e05d5d" stroke="none" />
			</marker>
			<marker id="{uid}-arr-blue" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#3d7dd8" stroke="none" />
			</marker>
		</defs>

		<!-- the big triangle, lightly shaded -->
		<polygon points="{x0},{g} {P.x},{P.y} {T},{g}" class="fill-gold" stroke="none" />

		<!-- ground -->
		<line x1={x0 - 40} y1={g} x2={T + 40} y2={g} class="ink" />

		<!-- the ray -->
		<line x1={P.x} y1={P.y} x2={T} y2={g} class="gold" stroke-width="1.8" />

		<!-- lamp post -->
		<line x1={x0} y1={g} x2={x0} y2={P.y} class="ink" stroke-width="5" />
		<circle cx={x0} cy={P.y} r="8" fill="#f4c542" class="gold" stroke-width="1.5" />
		<polyline points="{x0 + 12},{g} {x0 + 12},{g - 12} {x0},{g - 12}" fill="none" class="muted" stroke-width="1.2" />

		<!-- the walker -->
		<line x1={W} y1={g} x2={W} y2={head + 14} class="ink" stroke-width="6" />
		<circle cx={W} cy={head + 7} r="7" class="ink" stroke="none" />
		<polyline points="{W - 12},{g} {W - 12},{g - 12} {W},{g - 12}" fill="none" class="muted" stroke-width="1.2" />
		<line x1={W + 14} y1={head - 14} x2={W + 64} y2={head - 14} class="red" stroke-width="2" marker-end="url(#{uid}-arr-red)" />
		<text x={W + 70} y={head - 9} class="red">{speed}</text>

		<!-- shadow -->
		<line x1={W} y1={g} x2={T} y2={g} stroke="#2b3445" stroke-width="7" opacity="0.35" />

		<!-- heights -->
		<text x={x0 - 12} y={(g + P.y) / 2 + 5} text-anchor="end">{post} m</text>
		<text x={W - 12} y={(g + head) / 2 + 12} text-anchor="end">{person} m</text>

		<!-- distances along the ground -->
		<line x1={x0} y1={g + 22} x2={W} y2={g + 22} class="muted" stroke-width="1.2" marker-start="url(#{uid}-arr)" marker-end="url(#{uid}-arr)" />
		<text x={(x0 + W) / 2} y={g + 40} text-anchor="middle" class="var">x</text>
		<line x1={W} y1={g + 22} x2={T} y2={g + 22} class="blue" stroke-width="1.5" marker-start="url(#{uid}-arr-blue)" marker-end="url(#{uid}-arr-blue)" />
		<text x={(W + T) / 2} y={g + 40} text-anchor="middle" class="var blue">s</text>
	</svg>
</Figure>
