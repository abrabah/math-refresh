<!--
	@component
	Static diagram: a power cable hanging between two pylons 200 m apart, the catenary
	y = 200 cosh(x/200) for −100 ≤ x ≤ 100, drawn to scale. Used by the arc length lesson.
-->
<script>
	import { Figure } from '#components';

	const s = 1.5; // px per metre
	const cx = 190; // x = 0
	const yTop = 60; // where the cable is attached
	const a = 200;
	const d = 100;
	const sag = a * (Math.cosh(d / a) - 1);
	const X = (/** @type {number} */ x) => cx + x * s;
	const Y = (/** @type {number} */ x) => yTop + (sag - a * (Math.cosh(x / a) - 1)) * s;
	const cable = Array.from({ length: 81 }, (_, i) => {
		const x = -d + (2 * d * i) / 80;
		return `${i ? 'L' : 'M'}${X(x).toFixed(1)},${Y(x).toFixed(1)}`;
	}).join(' ');
	const ground = yTop + 85 * s * 0.75;
	/** a lattice pylon with its top at (x, yTop) */
	const pylon = (/** @type {number} */ x) => {
		const top = [X(x), yTop - 6];
		const bl = [X(x) - 16, ground];
		const br = [X(x) + 16, ground];
		return { top, bl, br };
	};
</script>

<Figure
	alt="Two lattice pylons 200 m apart with a cable hanging between them in a shallow U shape, the catenary y = 200 cosh(x/200), sagging lowest midway between the pylons at x = 0."
	caption="Between x = −100 and x = 100 the cable sags: its length is more than the 200 m span."
	width={460}
>
	<svg viewBox="0 20 380 {ground + 50 - 20}">
		<defs>
			<marker id="catenary-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
		</defs>

		<line x1="20" y1={ground} x2="360" y2={ground} class="muted" stroke-width="1.5" />
		{#each [-d, d] as x}
			{@const p = pylon(x)}
			<polyline points="{p.bl.join(',')} {p.top.join(',')} {p.br.join(',')}" fill="none" class="ink" stroke-width="2" />
			<line x1={X(x) - 12} y1={yTop + 4} x2={X(x) + 12} y2={yTop + 4} class="ink" stroke-width="2" />
			{#each [0.3, 0.55, 0.8] as t}
				<line x1={p.top[0] - 16 * t} y1={yTop - 6 + (ground - yTop + 6) * t} x2={p.top[0] + 16 * t} y2={yTop - 6 + (ground - yTop + 6) * t} class="ink" stroke-width="1" />
			{/each}
		{/each}

		<path d={cable} fill="none" class="red" stroke-width="2.5" />
		<text x={X(0)} y={Y(0) + 24} text-anchor="middle" class="small red"><tspan class="var">y</tspan> = 200 cosh(<tspan class="var">x</tspan>/200)</text>
		<line x1={X(0)} y1={Y(0) - 6} x2={X(0)} y2={ground} class="muted" stroke-width="1" stroke-dasharray="2 4" />
		<text x={X(0)} y={ground + 18} text-anchor="middle" class="small muted">0</text>
		<text x={X(-d)} y={ground + 18} text-anchor="middle" class="small muted">−100</text>
		<text x={X(d)} y={ground + 18} text-anchor="middle" class="small muted">100</text>
		<line x1={X(-d)} y1={yTop - 22} x2={X(d)} y2={yTop - 22} class="muted" stroke-width="1.2" marker-start="url(#catenary-arr)" marker-end="url(#catenary-arr)" />
		<text x={X(0)} y={yTop - 28} text-anchor="middle" class="small muted">200 m</text>
	</svg>
</Figure>
