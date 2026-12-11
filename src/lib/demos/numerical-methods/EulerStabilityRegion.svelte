<!--
	@component
	Static diagram: forward Euler's stability region |1 + z| ≤ 1 in the complex z = hλ plane,
	with z for λ = −15 and the four step sizes of the lesson's table.
-->
<script>
	import { Figure } from '#components';

	const X = (/** @type {number} */ re) => 330 + re * 95;
	const Y = (/** @type {number} */ im) => 140 - im * 95;
	const lam = -15;
	const steps = [
		{ h: '0.05', z: 0.05 * lam, dy: -14 },
		{ h: '0.1', z: 0.1 * lam, dy: -14 },
		{ h: '0.125', z: 0.125 * lam, dy: -40 },
		{ h: '0.2', z: 0.2 * lam, dy: -14 }
	];
</script>

<Figure
	alt="The complex plane of z = h lambda. A shaded green disc of radius 1 centred at minus 1, touching 0 and minus 2, is forward Euler's stability region. Four dots on the negative real axis show z for lambda = minus 15: h = 0.05 gives minus 0.75 and h = 0.1 gives minus 1.5, inside; h = 0.125 gives minus 1.875, just inside; h = 0.2 gives minus 3, outside the disc."
	caption="Euler is stable when z = hλ lies in the green disc. With λ = −15, the step h = 0.2 puts z outside it."
	width={500}
>
	<svg viewBox="10 20 470 245">
		<circle cx={X(-1)} cy={Y(0)} r="95" class="fill-green green" />
		<line x1={X(-3.4)} y1={Y(0)} x2={X(1.2)} y2={Y(0)} class="muted" stroke-width="1.2" />
		<line x1={X(0)} y1={Y(1.2)} x2={X(0)} y2={Y(-1.2)} class="muted" stroke-width="1.2" />
		<text x={X(1.2)} y={Y(0) + 20} text-anchor="end" class="small muted">Re <tspan class="var" font-size="14">z</tspan></text>
		<text x={X(0) + 8} y={Y(1.2) + 12} class="small muted">Im <tspan class="var" font-size="14">z</tspan></text>
		{#each [-3, -2, -1, 0] as v}
			<line x1={X(v)} y1={Y(0) - 4} x2={X(v)} y2={Y(0) + 4} class="muted" stroke-width="1.2" />
		{/each}
		{#each [-3, -2, -1] as v}
			<text x={X(v) - (v === -2 ? 10 : 0)} y={Y(0) + 22} text-anchor="middle" class="small muted">−{-v}</text>
		{/each}
		<text x={X(0) + 10} y={Y(0) + 20} class="small muted">0</text>
		<text x={X(-1)} y={Y(0.55)} text-anchor="middle" class="green">stable</text>
		<text x={X(-1)} y={Y(-0.6) + 12} text-anchor="middle" class="small green">|1 + <tspan class="var" font-size="14">z</tspan>| ≤ 1</text>

		{#each steps as s}
			{@const inside = Math.abs(1 + s.z) <= 1}
			<circle cx={X(s.z)} cy={Y(0)} r="5.5" fill={inside ? '#2b3445' : '#e05d5d'} stroke="white" stroke-width="1.5" />
			{#if s.dy < -20}
				<line x1={X(s.z)} y1={Y(0) - 7} x2={X(s.z) - 8} y2={Y(0) + s.dy + 4} class="muted" stroke-width="1" />
			{/if}
			<text x={s.dy < -20 ? X(s.z) - 8 : X(s.z)} y={Y(0) + s.dy} text-anchor={s.dy < -20 ? 'end' : 'middle'} class={inside ? 'small' : 'small red'}><tspan font-style="italic">h</tspan> = {s.h}</text>
		{/each}
	</svg>
</Figure>
