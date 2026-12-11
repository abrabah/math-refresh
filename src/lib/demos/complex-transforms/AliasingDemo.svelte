<!--
	@component
	Sampling a cosine. Below the Nyquist rate the samples (red) fit a slower
	cosine (dashed) just as well: that impostor is the alias.
-->
<script>
	import { JSXBoard, Slider, Tex, colors } from '#components';

	let f = $state(3);
	let fs = $state(20);
	const MAXS = 61;

	/** apparent frequency after sampling, folded into [0, fs/2] */
	const alias = $derived(Math.abs(f - fs * Math.round(f / fs)));
	const ok = $derived(fs > 2 * f);

	/** @param {any} board */
	function setup(board) {
		board.create('functiongraph', [(t) => Math.cos(2 * Math.PI * f * t), 0, 1], {
			strokeColor: colors.blue,
			strokeWidth: 2,
			numberPointsHigh: 2000,
			highlight: false
		});
		board.create('functiongraph', [(t) => Math.cos(2 * Math.PI * alias * t), 0, 1], {
			strokeColor: colors.red,
			strokeWidth: 2,
			dash: 2,
			strokeOpacity: 0.8,
			highlight: false
		});
		for (let n = 0; n < MAXS; n++) {
			const tn = () => (n / fs <= 1 ? n / fs : -5);
			const p = board.create('point', [tn, () => Math.cos(2 * Math.PI * f * tn())], {
				name: '',
				fixed: true,
				color: colors.red,
				size: 3,
				highlight: false
			});
			board.create('segment', [[tn, 0], p], { strokeColor: colors.red, strokeWidth: 1, strokeOpacity: 0.5, highlight: false });
		}
	}
</script>

<JSXBoard bbox={[-0.03, 1.4, 1.03, -1.4]} height={320} {setup} deps={[f, fs]} caption="Blue: the true signal cos(2πft) over one second. Red dots: samples. Dashed red: the lowest-frequency cosine through the same samples.">
	<Slider label="signal frequency f" bind:value={f} min={0} max={20} step={0.1} unit=" Hz" />
	<Slider label="sampling rate fs" bind:value={fs} min={2} max={60} step={0.5} unit=" Hz" />
	<div class="readout">
		<Tex math={`f_s/2 = ${(fs / 2).toFixed(2)}\\text{ Hz}, \\qquad \\text{apparent frequency} = ${alias.toFixed(2)}\\text{ Hz}`} />
		<span class={ok ? 'good' : 'bad'}>{ok ? 'fs > 2f: no aliasing' : 'fs ≤ 2f: aliased!'}</span>
	</div>
</JSXBoard>

<style>
	.readout {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: 1rem;
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
	.good {
		color: #2a9d8f;
		font-weight: 600;
	}
	.bad {
		color: #e05d5d;
		font-weight: 600;
	}
</style>
