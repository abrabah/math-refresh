<!--
	@component
	Frequency response of a driven damped oscillator x'' + 2ζω₀x' + ω₀²x = (F₀/m) cos ωt:
	amplitude ratio M(r) = 1/√((1 − r²)² + (2ζr)²) and phase lag, against r = ω/ω₀.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';
	import { fmt } from './ode.js';

	let zeta = $state(0.15);
	let r = $state(0.8);

	const M = (/** @type {number} */ s, /** @type {number} */ z) =>
		1 / Math.sqrt((1 - s * s) ** 2 + (2 * z * s) ** 2);
	const phase = (/** @type {number} */ s, /** @type {number} */ z) =>
		Math.atan2(2 * z * s, 1 - s * s); // 0..π
	const peak = $derived(
		zeta < Math.SQRT1_2
			? { r: Math.sqrt(1 - 2 * zeta * zeta), M: 1 / (2 * zeta * Math.sqrt(1 - zeta * zeta)) }
			: { r: 0, M: 1 }
	);

	/** @param {any} board */
	function setupAmp(board) {
		for (const z of [0.05, 0.1, 0.25, 0.5, 1]) {
			board.create('functiongraph', [(/** @type {number} */ s) => M(s, z), 0, 3], {
				strokeColor: colors.gray,
				strokeWidth: 1,
				strokeOpacity: 0.5
			});
		}
		board.create('functiongraph', [(/** @type {number} */ s) => M(s, zeta), 0, 3], {
			strokeColor: colors.blue,
			strokeWidth: 2.8
		});
		board.create('point', [() => r, () => M(r, zeta)], {
			name: '',
			size: 5,
			color: colors.red,
			fixed: true,
			showInfobox: false
		});
		board.create(
			'segment',
			[
				[() => r, 0],
				[() => r, () => M(r, zeta)]
			],
			{ strokeColor: colors.red, dash: 2, fixed: true }
		);
		board.create('text', [2.6, -0.6, 'ω/ω₀'], { fontSize: 12, fixed: true });
		board.create('text', [0.05, 10.6, 'amplitude ratio'], { fontSize: 12, fixed: true });
	}

	/** @param {any} board */
	function setupPhase(board) {
		board.create(
			'functiongraph',
			[(/** @type {number} */ s) => (phase(s, zeta) * 180) / Math.PI, 0, 3],
			{ strokeColor: colors.purple, strokeWidth: 2.5 }
		);
		board.create('point', [() => r, () => (phase(r, zeta) * 180) / Math.PI], {
			name: '',
			size: 4,
			color: colors.red,
			fixed: true,
			showInfobox: false
		});
		board.create('text', [0.05, 195, 'phase lag (°)'], { fontSize: 12, fixed: true });
	}
</script>

<JSXBoard
	bbox={[-0.15, 11, 3.05, -1]}
	height={300}
	setup={setupAmp}
	deps={[zeta, r]}
	caption="Amplitude of the steady state relative to the static deflection F₀/k. Grey: ζ = 0.05, 0.1, 0.25, 0.5, 1."
/>
<JSXBoard
	bbox={[-0.15, 205, 3.05, -20]}
	height={170}
	setup={setupPhase}
	deps={[zeta, r]}
	caption="Phase lag of the response behind the force."
>
	<Slider label="\zeta" tex bind:value={zeta} min={0.02} max={1.5} step={0.01} />
	<Slider label="\omega/\omega_0" tex bind:value={r} min={0} max={3} step={0.01} />
	<div class="row">
		<Tex
			math={`M = ${fmt(M(r, zeta), 2)},\\quad \\varphi = ${fmt((phase(r, zeta) * 180) / Math.PI, 0)}^\\circ`}
		/>
		{#if zeta < Math.SQRT1_2}
			<Tex
				math={`\\text{peak at } \\omega/\\omega_0 = \\sqrt{1 - 2\\zeta^2} = ${fmt(peak.r, 3)},\\; M_{\\max} = \\frac{1}{2\\zeta\\sqrt{1-\\zeta^2}} = ${fmt(peak.M, 2)}`}
			/>
		{:else}
			<span>No resonance peak for ζ ≥ 1/√2 ≈ 0.707.</span>
		{/if}
	</div>
</JSXBoard>

<style>
	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 1.5rem;
		font-size: 0.9rem;
		margin-top: 0.3rem;
	}
</style>
