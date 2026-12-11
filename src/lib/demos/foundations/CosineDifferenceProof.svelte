<!--
	@component
	Static diagram for the proof of cos(A − B): left, P at angle A and Q at angle B on the unit circle,
	joined by a chord; right, the same picture rotated clockwise by B, so Q lands on (1, 0) and P on the
	point at angle A − B. The chord has the same length in both. Used in the trig identities lesson.
-->
<script>
	import { Figure } from '#components';

	const R = 95;
	const cy = 165;
	const A = (115 * Math.PI) / 180;
	const B = (35 * Math.PI) / 180;
	const left = 190;
	const right = 500;
	const pt = (/** @type {number} */ cx, /** @type {number} */ a, r = R) => [cx + r * Math.cos(a), cy - r * Math.sin(a)];
	const arc = (/** @type {number} */ cx, /** @type {number} */ a1, /** @type {number} */ a2, /** @type {number} */ r) => {
		const [x1, y1] = pt(cx, a1, r);
		const [x2, y2] = pt(cx, a2, r);
		return `M${x1},${y1} A${r},${r} 0 0 0 ${x2},${y2}`;
	};
	const P = pt(left, A);
	const Q = pt(left, B);
	const P2 = pt(right, A - B);
	const Q2 = pt(right, 0);
	const aLab = pt(left, A / 2 + 0.25, 40);
	const bLab = pt(left, B / 2, 68);
	const abLab = pt(right, (A - B) / 2, 34);
</script>

<Figure
	alt="Two unit circles. Left: point P at angle A, coordinates cos A, sin A, and point Q at angle B, coordinates cos B, sin B, joined by a red chord. Right: the same two points rotated clockwise by B, so Q is at 1, 0 and P is at angle A minus B, coordinates cos of A minus B, sin of A minus B. The red chord has the same length."
	caption="Rotating by −B moves both points but not the distance between them."
	width={620}
>
	<svg viewBox="0 40 650 240">
		<defs>
			<marker id="cos-diff-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
				<path d="M0,0 L10,5 L0,10 z" fill="#8a94a6" stroke="none" />
			</marker>
		</defs>

		{#each [left, right] as cx}
			<line x1={cx - R - 18} y1={cy} x2={cx + R + 18} y2={cy} class="muted" stroke-width="1.2" />
			<line x1={cx} y1={cy + R + 8} x2={cx} y2={cy - R - 8} class="muted" stroke-width="1.2" />
			<circle {cx} {cy} r={R} fill="none" class="ink" stroke-width="1.5" />
		{/each}

		<!-- left: angles A and B -->
		<line x1={left} y1={cy} x2={P[0]} y2={P[1]} class="muted" stroke-width="1.2" />
		<line x1={left} y1={cy} x2={Q[0]} y2={Q[1]} class="muted" stroke-width="1.2" />
		<path d={arc(left, 0, A, 26)} fill="none" class="gold" stroke-width="1.5" />
		<path d={arc(left, 0, B, 56)} fill="none" class="purple" stroke-width="1.5" />
		<text x={aLab[0]} y={aLab[1] + 5} text-anchor="middle" class="var gold">A</text>
		<text x={bLab[0]} y={bLab[1] + 6} text-anchor="middle" class="var purple">B</text>
		<line x1={P[0]} y1={P[1]} x2={Q[0]} y2={Q[1]} class="red" stroke-width="2.5" />
		<circle cx={P[0]} cy={P[1]} r="4" />
		<circle cx={Q[0]} cy={Q[1]} r="4" />
		<text x={P[0] - 6} y={P[1] - 10} text-anchor="end" class="small"><tspan class="var">P</tspan> (cos <tspan class="var">A</tspan>, sin <tspan class="var">A</tspan>)</text>
		<text x={Q[0] + 8} y={Q[1] - 8} class="small"><tspan class="var">Q</tspan> (cos <tspan class="var">B</tspan>, sin <tspan class="var">B</tspan>)</text>

		<!-- rotate -->
		<path d="M{left + R + 20},{cy + 45} Q{(left + right) / 2},{cy + 75} {right - R - 20},{cy + 45}" fill="none" class="muted" stroke-width="1.5" marker-end="url(#cos-diff-arrow)" />
		<text x={(left + right) / 2} y={cy + 88} text-anchor="middle" class="small muted">rotate by −<tspan class="var">B</tspan></text>

		<!-- right: angle A − B -->
		<line x1={right} y1={cy} x2={P2[0]} y2={P2[1]} class="muted" stroke-width="1.2" />
		<path d={arc(right, 0, A - B, 26)} fill="none" class="gold" stroke-width="1.5" />
		<text x={abLab[0] + 4} y={abLab[1] + 4} class="small gold"><tspan class="var">A</tspan> − <tspan class="var">B</tspan></text>
		<line x1={P2[0]} y1={P2[1]} x2={Q2[0]} y2={Q2[1]} class="red" stroke-width="2.5" />
		<circle cx={P2[0]} cy={P2[1]} r="4" />
		<circle cx={Q2[0]} cy={Q2[1]} r="4" />
		<text x={P2[0]} y={P2[1] - 14} text-anchor="middle" class="small">(cos(<tspan class="var">A</tspan> − <tspan class="var">B</tspan>), sin(<tspan class="var">A</tspan> − <tspan class="var">B</tspan>))</text>
		<text x={Q2[0] + 6} y={Q2[1] + 20} class="small">(1, 0)</text>
	</svg>
</Figure>
