<!--
	@component
	Static diagram: eigenvalues on the real line and a shift σ. Inverse iteration with that shift
	converges to λ_J, the eigenvalue closest to σ, at a rate set by the ratio of the distance to it
	and the distance to the second closest, λ_K.
-->
<script>
	import { Figure } from '#components';

	const X = (/** @type {number} */ v) => 40 + v * 62;
	const y = 110;
	const lams = [1, 3.2, 4.4, 7.4];
	const sigma = 4;
	const J = 4.4;
	const K = 3.2;
</script>

<Figure
	alt="A horizontal real line with four eigenvalues marked as dots. An orange shift sigma sits between two of them, slightly closer to the one on its right, labelled lambda J. The one on its left is lambda K, the second closest. A short green bracket marks the distance from sigma to lambda J, and a longer blue bracket the distance from sigma to lambda K."
	caption="Inverse iteration finds the eigenvalue nearest σ. Each step shrinks the error by the green distance over the blue one."
	width={540}
>
	<svg viewBox="20 30 500 155">
		<line x1={X(0.3)} y1={y} x2={X(7.9)} y2={y} class="muted" stroke-width="1.5" />
		{#each lams as l}
			<circle cx={X(l)} cy={y} r="6" fill={l === J ? '#2a9d8f' : l === K ? '#3d7dd8' : '#2b3445'} stroke="none" />
		{/each}
		<text x={X(J)} y={y + 28} text-anchor="middle" class="green"><tspan class="var">λ</tspan><tspan dy="4" font-size="12">J</tspan></text>
		<text x={X(K)} y={y + 28} text-anchor="middle" class="blue"><tspan class="var">λ</tspan><tspan dy="4" font-size="12">K</tspan></text>
		<text x={X(1)} y={y + 28} text-anchor="middle" class="muted"><tspan class="var">λ</tspan></text>
		<text x={X(7.4)} y={y + 28} text-anchor="middle" class="muted"><tspan class="var">λ</tspan></text>

		<!-- the shift -->
		<path d="M{X(sigma)},{y - 4} l-7,-12 h14 z" fill="#f4a261" stroke="none" />
		<text x={X(sigma)} y={y - 22} text-anchor="middle" class="orange"><tspan class="var">σ</tspan></text>

		<!-- distances -->
		<path d="M{X(sigma)},{y - 40} v-6 H{X(J)} v6" fill="none" class="green" stroke-width="1.5" />
		<text x={(X(sigma) + X(J)) / 2 + 10} y={y - 54} class="small green">nearest</text>
		<path d="M{X(K)},{y + 42} v6 H{X(sigma)} v-6" fill="none" class="blue" stroke-width="1.5" />
		<text x={(X(K) + X(sigma)) / 2} y={y + 64} text-anchor="middle" class="small blue">second nearest</text>
	</svg>
</Figure>
