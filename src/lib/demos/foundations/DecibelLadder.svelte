<!--
	@component
	The decibel scale as a logarithmic number line. Each step to the right multiplies
	sound intensity by 10 and adds 10 dB. Move the slider to see intensity vs. decibels.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let dB = $state(60);

	const I0 = 1e-12; // threshold of hearing, W/m²
	const intensity = $derived(I0 * 10 ** (dB / 10));
	const ratio = $derived(10 ** (dB / 10));

	const sounds = [
		{ dB: 10, name: 'breathing' },
		{ dB: 30, name: 'whisper' },
		{ dB: 60, name: 'conversation' },
		{ dB: 85, name: 'heavy traffic' },
		{ dB: 110, name: 'rock concert' },
		{ dB: 120, name: 'pain threshold' }
	];

	/** Formats a number as m × 10^k in LaTeX. @param {number} x */
	function sci(x) {
		const k = Math.floor(Math.log10(x) + 1e-9);
		const m = x / 10 ** k;
		return `${m.toFixed(2)} \\times 10^{${k}}`;
	}

	/** @param {any} board */
	function setup(board) {
		board.create('segment', [[0, 0], [12, 0]], { strokeColor: colors.ink, strokeWidth: 2, fixed: true });
		for (let k = 0; k <= 12; k++) {
			board.create('segment', [[k, -0.12], [k, 0.12]], { strokeColor: colors.ink, strokeWidth: 1.5, fixed: true });
			board.create('text', [k, -0.45, `${k * 10}`], { anchorX: 'middle', fontSize: 12, fixed: true, strokeColor: colors.gray });
			if (k % 2 === 0)
				board.create('text', [k, -0.95, `10<sup>${k - 12}</sup>`], { anchorX: 'middle', fontSize: 11, fixed: true, strokeColor: colors.purple });
		}
		board.create('text', [-0.6, -0.45, 'dB'], { anchorX: 'right', fontSize: 12, fixed: true, strokeColor: colors.gray });
		board.create('text', [-0.6, -0.95, 'W/m²'], { anchorX: 'right', fontSize: 11, fixed: true, strokeColor: colors.purple });
		sounds.forEach((s, i) => {
			const y = i % 2 === 0 ? 0.6 : 1.2;
			board.create('segment', [[s.dB / 10, 0], [s.dB / 10, y - 0.15]], { strokeColor: colors.gray, dash: 1, strokeWidth: 1, fixed: true });
			board.create('text', [s.dB / 10, y, s.name], { anchorX: 'middle', fontSize: 12, fixed: true, strokeColor: colors.green });
		});
		board.create('point', [() => dB / 10, 0], { name: '', fixed: true, size: 6, color: colors.red });
	}
</script>

<JSXBoard bbox={[-1.8, 1.8, 12.8, -1.3]} height={220} axis={false} {setup} deps={dB} caption="Equal steps along the decibel scale are equal multiplications of intensity.">
	<Slider label={'\\text{level (dB)}'} tex bind:value={dB} min={0} max={120} step={1} />
	<div class="readout">
		<Tex math={`I = ${sci(intensity)}\\ \\text{W/m}^2`} />
		<Tex math={`\\frac{I}{I_0} = ${sci(ratio)}`} />
		<Tex math={`10\\log_{10}\\!\\left(\\frac{I}{I_0}\\right) = ${dB}\\ \\text{dB}`} />
	</div>
</JSXBoard>

<style>
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 1rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
</style>
