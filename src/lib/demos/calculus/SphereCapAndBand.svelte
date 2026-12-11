<!--
	@component
	Static diagram: a spherical tank of radius 20 m with a 5 m tall cap at the top and a 5 m tall
	band round the equator, both shaded red, drawn to scale. Used by the arc length and surface area lesson.
-->
<script>
	import { Figure } from '#components';

	const R = 20; // metres
	const h = 5; // metres
	const s = 6.5; // px per metre
	const cx = 170;
	const cy = 165;
	const k = 0.22; // ellipse flattening
	const r = R * s;
	/** half-width (px) of the sphere at height z (metres) */
	const w = (/** @type {number} */ z) => Math.sqrt(R * R - z * z) * s;
	const Y = (/** @type {number} */ z) => cy - z * s;
	/** a zone of the sphere between heights z1 < z2: front face */
	const zone = (/** @type {number} */ z1, /** @type {number} */ z2) => {
		const n = 30;
		const right = Array.from({ length: n + 1 }, (_, i) => {
			const z = z1 + ((z2 - z1) * i) / n;
			return `L${cx + w(z)},${Y(z)}`;
		}).join(' ');
		const left = Array.from({ length: n + 1 }, (_, i) => {
			const z = z2 - ((z2 - z1) * i) / n;
			return `L${cx - w(z)},${Y(z)}`;
		}).join(' ');
		const top = w(z2) > 0.5 ? `A${w(z2)},${w(z2) * k} 0 0 1 ${cx - w(z2)},${Y(z2)}` : '';
		return `M${cx - w(z1)},${Y(z1)} A${w(z1)},${w(z1) * k} 0 0 0 ${cx + w(z1)},${Y(z1)} ${right} ${top} ${left} Z`;
	};
</script>

<Figure
	alt="A sphere of radius 20 m. Two zones are shaded red: a cap at the top, 5 m tall, and a band 5 m tall centred on the equator. The band goes further round, but the cap's surface is more tilted."
	caption="Same height, same area: the band is wider round, but the cap's surface is more tilted, and the two effects cancel exactly."
	width={400}
>
	<svg viewBox="0 18 360 300">
		<defs>
			<marker id="sphere-cap-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
		</defs>

		<circle {cx} {cy} r={r} class="fill-blue blue" />
		<path d={zone(-h / 2, h / 2)} fill="#f1c4c4" class="red" stroke-width="1.6" />
		<path d={zone(R - h, R)} fill="#f1c4c4" class="red" stroke-width="1.6" />

		<!-- radius -->
		<line x1={cx} y1={cy} x2={cx - r * Math.cos(1)} y2={cy + r * Math.sin(1)} class="ink" stroke-width="1.3" />
		<circle {cx} {cy} r="2.5" fill="#2b3445" stroke="none" />
		<text x={cx - (r / 2) * Math.cos(1) + 10} y={cy + (r / 2) * Math.sin(1) + 12} class="small">20 m</text>

		<!-- heights -->
		{#each [[R - h, R], [-h / 2, h / 2]] as [z1, z2]}
			<line x1={cx + w(z1) + 4} y1={Y(z1)} x2={cx + r + 30} y2={Y(z1)} class="muted" stroke-width="1" />
			<line x1={cx + w(z2) + 4} y1={Y(z2)} x2={cx + r + 30} y2={Y(z2)} class="muted" stroke-width="1" />
			<line x1={cx + r + 22} y1={Y(z2)} x2={cx + r + 22} y2={Y(z1)} class="muted" stroke-width="1.2" marker-start="url(#sphere-cap-arr)" marker-end="url(#sphere-cap-arr)" />
			<text x={cx + r + 30} y={(Y(z1) + Y(z2)) / 2 + 5} class="small red">5 m</text>
		{/each}
	</svg>
</Figure>
